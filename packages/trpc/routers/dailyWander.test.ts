import { beforeEach, describe, expect, test } from "vitest";

import {
  bookmarkLinks,
  bookmarks,
  bookmarkTags,
  dailyWanderFeedback,
  tagsOnBookmarks,
} from "@karakeep/db/schema";
import { BookmarkTypes } from "@karakeep/shared/types/bookmarks";

import type { CustomTestContext, TestDB } from "../testUtils";
import { defaultBeforeEach } from "../testUtils";

beforeEach<CustomTestContext>(defaultBeforeEach(true));

async function seedLinkBookmark(
  db: TestDB,
  userId: string,
  title: string,
  opts: { archived?: boolean; favourited?: boolean } = {},
) {
  const [bookmark] = await db
    .insert(bookmarks)
    .values({
      userId,
      title,
      type: BookmarkTypes.LINK,
      archived: opts.archived ?? false,
      favourited: opts.favourited ?? false,
    })
    .returning();
  await db.insert(bookmarkLinks).values({
    id: bookmark.id,
    url: `https://example.com/${bookmark.id}`,
    title,
    description: `${title} description`,
    publisher: "Example",
  });
  return bookmark;
}

describe("dailyWander", () => {
  test<CustomTestContext>("returns empty state when the user has no bookmarks", async ({
    apiCallers,
  }) => {
    const result = await apiCallers[0].dailyWander.candidates();
    expect(result.cards).toEqual([]);
    expect(result.totalEligible).toBe(0);
    expect(result.stats.totalLinkBookmarks).toBe(0);
  });

  test<CustomTestContext>("only draws from the caller's own non-archived bookmarks, with tags", async ({
    db,
    apiCallers,
  }) => {
    const me = await apiCallers[0].users.whoami();
    const other = await apiCallers[1].users.whoami();
    const mine = await seedLinkBookmark(db, me.id, "Mine");
    await seedLinkBookmark(db, me.id, "Archived", { archived: true });
    await seedLinkBookmark(db, other.id, "Theirs");

    const [tag] = await db
      .insert(bookmarkTags)
      .values({ name: "设计", userId: me.id })
      .returning();
    await db.insert(tagsOnBookmarks).values({
      bookmarkId: mine.id,
      tagId: tag.id,
      attachedBy: "human",
    });

    const result = await apiCallers[0].dailyWander.candidates();
    expect(result.cards).toHaveLength(1);
    expect(result.cards[0].bookmarkId).toBe(mine.id);
    expect(result.cards[0].title).toBe("Mine");
    expect(result.cards[0].url).toContain("example.com");
    expect(result.cards[0].tags).toEqual(["设计"]);
    expect(result.cards[0].reason).toBe("never_wandered");
    expect(result.stats.totalLinkBookmarks).toBe(1);
  });

  test<CustomTestContext>("skipped bookmarks rest in cooldown and leave the pool", async ({
    db,
    apiCallers,
  }) => {
    const me = await apiCallers[0].users.whoami();
    const a = await seedLinkBookmark(db, me.id, "A");
    const b = await seedLinkBookmark(db, me.id, "B");

    await apiCallers[0].dailyWander.feedback({
      bookmarkId: a.id,
      action: "skipped",
    });

    const result = await apiCallers[0].dailyWander.candidates();
    expect(result.cards.map((c) => c.bookmarkId)).toEqual([b.id]);
    expect(result.totalEligible).toBe(1);
    expect(result.stats.wanderedCount).toBe(1);
  });

  test<CustomTestContext>("bookmarks whose cooldown has expired can surface again", async ({
    db,
    apiCallers,
  }) => {
    const me = await apiCallers[0].users.whoami();
    const a = await seedLinkBookmark(db, me.id, "Old skip");
    await db.insert(dailyWanderFeedback).values({
      userId: me.id,
      bookmarkId: a.id,
      action: "skipped",
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });

    const result = await apiCallers[0].dailyWander.candidates();
    expect(result.cards.map((c) => c.bookmarkId)).toEqual([a.id]);
    expect(result.cards[0].reason).toBe("rested_after_feedback");
  });

  test<CustomTestContext>("not_interested rests longer than a skip", async ({
    db,
    apiCallers,
  }) => {
    const me = await apiCallers[0].users.whoami();
    const a = await seedLinkBookmark(db, me.id, "Not for me");
    await db.insert(dailyWanderFeedback).values({
      userId: me.id,
      bookmarkId: a.id,
      action: "not_interested",
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });

    const result = await apiCallers[0].dailyWander.candidates();
    expect(result.cards).toEqual([]);
    expect(result.totalEligible).toBe(0);
    // Saved bookmarks exist, so the empty state is "all resting".
    expect(result.stats.totalLinkBookmarks).toBe(1);
  });

  test<CustomTestContext>("excludeIds keeps already-seen cards out of the next draw", async ({
    db,
    apiCallers,
  }) => {
    const me = await apiCallers[0].users.whoami();
    const a = await seedLinkBookmark(db, me.id, "Seen");
    const b = await seedLinkBookmark(db, me.id, "Fresh");

    const result = await apiCallers[0].dailyWander.candidates({
      excludeIds: [a.id],
    });
    expect(result.cards.map((c) => c.bookmarkId)).toEqual([b.id]);
  });

  test<CustomTestContext>("feedback on another user's bookmark is rejected as not found", async ({
    db,
    apiCallers,
  }) => {
    const other = await apiCallers[1].users.whoami();
    const theirs = await seedLinkBookmark(db, other.id, "Theirs");

    await expect(
      apiCallers[0].dailyWander.feedback({
        bookmarkId: theirs.id,
        action: "liked",
      }),
    ).rejects.toThrowError(/not found/i);

    const rows = await db.select().from(dailyWanderFeedback);
    expect(rows).toEqual([]);
  });

  test<CustomTestContext>("unauthenticated callers cannot wander", async ({
    unauthedAPICaller,
  }) => {
    await expect(unauthedAPICaller.dailyWander.candidates()).rejects.toThrow();
  });
});
