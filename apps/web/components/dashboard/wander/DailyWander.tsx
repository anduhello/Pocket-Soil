"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import LoadingSpinner from "@/components/ui/spinner";
import { useTranslation } from "@/lib/i18n/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Heart, Shuffle, SkipForward, X } from "lucide-react";

import { useTRPC } from "@karakeep/shared-react/trpc";

type WanderAction = "skipped" | "liked" | "not_interested";

export function DailyWander() {
  const { t } = useTranslation();
  const api = useTRPC();
  const queryClient = useQueryClient();
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  const { data, isLoading, isFetching } = useQuery(
    api.dailyWander.candidates.queryOptions(
      { limit: 5, excludeIds: seenIds },
      { staleTime: Infinity },
    ),
  );

  const feedback = useMutation(api.dailyWander.feedback.mutationOptions());

  const cards = data?.cards ?? [];
  const card = cards[index];

  async function act(action: WanderAction) {
    if (!card) return;
    try {
      await feedback.mutateAsync({ bookmarkId: card.bookmarkId, action });
    } catch {
      toast({
        description: t("common.something_went_wrong", {
          defaultValue: "Something went wrong",
        }),
        variant: "destructive",
      });
      return;
    }
    const nextSeen = [...seenIds, card.bookmarkId];
    if (index + 1 < cards.length) {
      setSeenIds(nextSeen);
      setIndex(index + 1);
    } else {
      // Batch exhausted: draw the next one, excluding everything seen
      // this session so cards do not repeat back-to-back.
      setSeenIds(nextSeen);
      setIndex(0);
      await queryClient.invalidateQueries(
        api.dailyWander.candidates.pathFilter(),
      );
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-10">
        <LoadingSpinner />
      </div>
    );
  }

  if (!card) {
    const hasBookmarks = (data?.stats.totalLinkBookmarks ?? 0) > 0;
    return (
      <div className="flex flex-col items-center gap-y-3 p-10 text-center">
        <Shuffle className="size-8 text-muted-foreground" />
        <p className="text-lg font-medium">
          {t(
            hasBookmarks
              ? "seedbed.wander_empty_resting_title"
              : "seedbed.wander_empty_none_title",
          )}
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          {t(
            hasBookmarks
              ? "seedbed.wander_empty_resting_help"
              : "seedbed.wander_empty_none_help",
          )}
        </p>
        {hasBookmarks && seenIds.length > 0 && (
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={async () => {
              setSeenIds([]);
              setIndex(0);
              await queryClient.invalidateQueries(
                api.dailyWander.candidates.pathFilter(),
              );
            }}
          >
            {t("seedbed.wander_restart")}
          </Button>
        )}
      </div>
    );
  }

  const reasonText =
    card.reason === "never_wandered"
      ? t("seedbed.wander_reason_never", { days: card.savedDaysAgo })
      : card.reason === "favourited"
        ? t("seedbed.wander_reason_favourited", { days: card.savedDaysAgo })
        : t("seedbed.wander_reason_rested", { days: card.savedDaysAgo });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-y-4">
      <p className="text-sm text-muted-foreground">{reasonText}</p>
      <article className="flex flex-col gap-y-3 rounded-md border bg-background p-5">
        {card.imageUrl && (
          // Cover images come from the saved page itself; plain img keeps
          // arbitrary remote hosts working without next/image config.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.imageUrl}
            alt=""
            className="max-h-64 w-full rounded-md object-cover"
            loading="lazy"
          />
        )}
        <h2 className="text-xl font-semibold leading-snug">{card.title}</h2>
        {card.description && (
          <p className="line-clamp-4 text-sm text-muted-foreground">
            {card.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {card.publisher && <span>{card.publisher}</span>}
          {card.tags.map((tag) => (
            <span key={tag} className="rounded-full border px-2 py-0.5">
              {tag}
            </span>
          ))}
        </div>
        {/* Opening the original link is plain navigation: it is not
            recorded and never marks the bookmark as used. */}
        <a
          href={card.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ExternalLink className="size-4" />
          {t("seedbed.wander_open_original")}
        </a>
      </article>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={feedback.isPending}
          onClick={() => act("skipped")}
        >
          <SkipForward className="mr-1 size-4" />
          {t("seedbed.wander_skip")}
        </Button>
        <Button
          variant="outline"
          disabled={feedback.isPending}
          onClick={() => act("liked")}
        >
          <Heart className="mr-1 size-4" />
          {t("seedbed.wander_like")}
        </Button>
        <Button
          variant="ghost"
          disabled={feedback.isPending}
          onClick={() => act("not_interested")}
        >
          <X className="mr-1 size-4" />
          {t("seedbed.wander_not_interested")}
        </Button>
      </div>
    </div>
  );
}
