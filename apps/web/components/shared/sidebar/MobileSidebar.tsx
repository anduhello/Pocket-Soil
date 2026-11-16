import { useTranslation } from "@/lib/i18n/server";
import { TFunction } from "i18next";

import MobileSidebarItem from "./ModileSidebarItem";
import { TSidebarItem } from "./TSidebarItem";

export default async function MobileSidebar({
  items,
}: {
  items: (t: TFunction) => TSidebarItem[];
}) {
  // oxlint-disable-next-line rules-of-hooks
  const { t } = await useTranslation();
  return (
    <aside className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-background/95 px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_20px_-16px_rgba(44,58,36,0.45)] backdrop-blur-md sm:hidden">
      <ul className="mx-auto flex w-full max-w-md items-center justify-around gap-1">
        {items(t).map((item) => (
          <MobileSidebarItem
            key={item.name}
            logo={item.icon}
            name={item.name}
            path={item.path}
          />
        ))}
      </ul>
    </aside>
  );
}
