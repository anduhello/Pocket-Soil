import { TRPCError } from "@trpc/server";
import { and, eq, inArray, sql } from "drizzle-orm";

import type { DB } from "@karakeep/db";
import {
  bookmarkLinks,
  bookmarks,
  bookmarkTags,
  dailyWanderFeedback,
  tagsOnBookmarks,
} from "@karakeep/db/schema";
import { BookmarkTypes } from "@karakeep/shared/types/bookmarks";

// Cooldowns keep recently handled bookmarks out of the wander pool.
// "not_interested" is a stronger signal, so it rests much longer.
export const WANDER_SKIP_COOLDOWN_DAYS = 7;
export const WANDER_LIKED_COOLDOWN_DAYS = 7;
export const WANDER_NOT_INTERESTED_COOLDOWN_DAYS = 30;

export type DailyWanderAction = "skipped" | "liked" | "not_interested";

const DAY_MS = 24 * 60 * 60 * 1000;

function cooldownMs(action: DailyWanderAction): number {
  switch (action) {
    case "skipped":
      return WANDER_SKIP_COOLDOWN_DAYS * DAY_MS;
    case "liked":
      return WANDER_LIKED_COOLDOWN_DAYS * DAY_MS;
    case "not_interested":
      return WANDER_NOT_INTERESTED_COOLDOWN_DAYS * DAY_MS;
  }
}

export interface DailyWanderCard {
  bookmarkId: string;
  title: string;
  description: string | null;
  url: string;
  publisher: string | null;
  imageUrl: string | null;
  tags: string[];
  favourited: boolean;
  savedAt: Date;
  // Real, checkable reason this card surfaced (never invented copy).
  reason: "never_wandered" | "rested_after_feedback" | "favourited";
  savedDaysAgo: number;
}

export class DailyWanderService {
  constructor(private db: DB) {}

  /**
   * Draw wander candidates from the user's own non-archived link bookmarks.
   * Bookmarks still inside their feedback cooldown are excluded; among the
   * rest, never-wandered ones come first and the order is shuffled so each
   * visit feels like a rediscovery rather than a fixed list.
   */
  candidates(
    userId: string,
    opts: { limit?: number; excludeIds?: string[]; now?: Date } = {},
  ): { cards: DailyWanderCard[]; totalEligible: number } {
    const limit = Math.min(Math.max(opts.limit ?? 5, 1), 20);
    const now = opts.now ?? new Date();
    const exclude = new Set(opts.excludeIds ?? []);

    const rows = this.db
      .select({
        id: bookmarks.id,
        title: bookmarks.title,
        summary: bookmarks.summary,
        favourited: bookmarks.favourited,
        createdAt: bookmarks.createdAt,
        url: bookmarkLinks.url,
        linkTitle: bookmarkLinks.title,
        description: bookmarkLinks.description,
        publisher: bookmarkLinks.publisher,
        imageUrl: bookmarkLinks.imageUrl,
      })
      .from(bookmarks)
      .innerJoin(bookmarkLinks, eq(bookmarkLinks.id, bookmarks.id))
      .where(
        and(
          eq(bookmarks.userId, userId),
          eq(bookmarks.archived, false),
          eq(bookmarks.type, BookmarkTypes.LINK),
        ),
      )
      .all();

    // Latest feedback per bookmark for this user.
    const feedbackRows = this.db
      .select({
        bookmarkId: dailyWanderFeedback.bookmarkId,
        action: dailyWanderFeedback.action,
        createdAt: dailyWanderFeedback.createdAt,
      })
      .from(dailyWanderFeedback)
      .where(eq(dailyWanderFeedback.userId, userId))
      .all();
    const latest = new Map<
      string,
      { action: DailyWanderAction; createdAt: Date }
    >();
    for (const row of feedbackRows) {
      const prev = latest.get(row.bookmarkId);
      if (!prev || row.createdAt > prev.createdAt) {
        latest.set(row.bookmarkId, {
          action: row.action,
          createdAt: row.createdAt,
        });
      }
    }

    const eligible = rows.filter((row) => {
      if (exclude.has(row.id)) return false;
      const fb = latest.get(row.id);
      if (!fb) return true;
      return now.getTime() - fb.createdAt.getTime() >= cooldownMs(fb.action);
    });

    // Never-wandered first, then longest-rested; shuffle within each group.
    const shuffled = eligible
      .map((row) => ({ row, key: Math.random() }))
      .sort((a, b) => {
        const fa = latest.get(a.row.id);
        const fb = latest.get(b.row.id);
        if (!fa && fb) return -1;
        if (fa && !fb) return 1;
        if (fa && fb && fa.createdAt.getTime() !== fb.createdAt.getTime()) {
          return fa.createdAt.getTime() - fb.createdAt.getTime();
        }
        return a.key - b.key;
      })
      .map(({ row }) => row);

    const picked = shuffled.slice(0, limit);

    const tagRows =
      picked.length === 0
        ? []
        : this.db
            .select({
              bookmarkId: tagsOnBookmarks.bookmarkId,
              name: bookmarkTags.name,
            })
            .from(tagsOnBookmarks)
            .innerJoin(bookmarkTags, eq(bookmarkTags.id, tagsOnBookmarks.tagId))
            .where(
              inArray(
                tagsOnBookmarks.bookmarkId,
                picked.map((r) => r.id),
              ),
            )
            .all();
    const tagsByBookmark = new Map<string, string[]>();
    for (const t of tagRows) {
      const list = tagsByBookmark.get(t.bookmarkId) ?? [];
      list.push(t.name);
      tagsByBookmark.set(t.bookmarkId, list);
    }

    const cards: DailyWanderCard[] = picked.map((row) => {
      const fb = latest.get(row.id);
      return {
        bookmarkId: row.id,
        title: row.title ?? row.linkTitle ?? row.url,
        description: row.description ?? row.summary,
        url: row.url,
        publisher: row.publisher,
        imageUrl: row.imageUrl,
        tags: tagsByBookmark.get(row.id) ?? [],
        favourited: row.favourited,
        savedAt: row.createdAt,
        reason: !fb
          ? "never_wandered"
          : row.favourited
            ? "favourited"
            : "rested_after_feedback",
        savedDaysAgo: Math.max(
          0,
          Math.floor((now.getTime() - row.createdAt.getTime()) / DAY_MS),
        ),
      };
    });

    return { cards, totalEligible: eligible.length };
  }

  /**
   * Persist a skip/feedback action. The bookmark must belong to the user;
   * other users' bookmarks are reported as not found so existence is not
   * leaked across accounts.
   */
  recordFeedback(
    userId: string,
    bookmarkId: string,
    action: DailyWanderAction,
  ): { id: string; bookmarkId: string; action: DailyWanderAction } {
    const owned = this.db
      .select({ id: bookmarks.id })
      .from(bookmarks)
      .where(and(eq(bookmarks.id, bookmarkId), eq(bookmarks.userId, userId)))
      .get();
    if (!owned) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Bookmark not found",
      });
    }
    const inserted = this.db
      .insert(dailyWanderFeedback)
      .values({ userId, bookmarkId, action })
      .returning({ id: dailyWanderFeedback.id })
      .get();
    return { id: inserted.id, bookmarkId, action };
  }

  /** Counts used by the empty state to explain why nothing surfaced. */
  stats(userId: string): {
    totalLinkBookmarks: number;
    wanderedCount: number;
  } {
    const total = this.db
      .select({ count: sql<number>`count(*)` })
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, userId),
          eq(bookmarks.archived, false),
          eq(bookmarks.type, BookmarkTypes.LINK),
        ),
      )
      .get();
    const wandered = this.db
      .select({
        count: sql<number>`count(distinct ${dailyWanderFeedback.bookmarkId})`,
      })
      .from(dailyWanderFeedback)
      .where(eq(dailyWanderFeedback.userId, userId))
      .get();
    return {
      totalLinkBookmarks: total?.count ?? 0,
      wanderedCount: wandered?.count ?? 0,
    };
  }
}
