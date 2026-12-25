import { DailyWander } from "@/components/dashboard/wander/DailyWander";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/lib/i18n/server";
import { Shuffle } from "lucide-react";

export default async function WanderPage() {
  // oxlint-disable-next-line rules-of-hooks
  const { t } = await useTranslation();

  return (
    <div className="flex flex-col gap-y-4 rounded-md border bg-background p-4">
      <span className="flex items-center gap-1 text-2xl">
        <Shuffle />
        {t("seedbed.wander_title")}
      </span>
      <p className="text-sm text-muted-foreground">
        {t("seedbed.wander_subtitle")}
      </p>
      <Separator />
      <DailyWander />
    </div>
  );
}
