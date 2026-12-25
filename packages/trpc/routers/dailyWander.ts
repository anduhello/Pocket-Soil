import { z } from "zod";

import { router, sessionProcedure } from "../index";
import { DailyWanderService } from "../models/dailyWander";

export const dailyWanderRouter = router({
  // Today's wander candidates from the caller's own bookmarks. An empty
  // `cards` list is a normal state (nothing saved yet, or everything is
  // still resting in its feedback cooldown); `stats` explains which.
  candidates: sessionProcedure
    .input(
      z
        .object({
          limit: z.number().int().min(1).max(20).optional(),
          excludeIds: z.array(z.string()).max(200).optional(),
        })
        .optional(),
    )
    .query(({ ctx, input }) => {
      const service = new DailyWanderService(ctx.db);
      const { cards, totalEligible } = service.candidates(ctx.user.id, input);
      return { cards, totalEligible, stats: service.stats(ctx.user.id) };
    }),
  // Skip / like / not-interested. Opening the original link is a plain
  // client-side navigation and is deliberately not recorded here.
  feedback: sessionProcedure
    .input(
      z.object({
        bookmarkId: z.string().min(1),
        action: z.enum(["skipped", "liked", "not_interested"]),
      }),
    )
    .mutation(({ ctx, input }) =>
      new DailyWanderService(ctx.db).recordFeedback(
        ctx.user.id,
        input.bookmarkId,
        input.action,
      ),
    ),
});
