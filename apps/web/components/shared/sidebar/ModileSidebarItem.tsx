"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { haptic } from "@/lib/haptic";
import { cn } from "@/lib/utils";

export default function MobileSidebarItem({
  logo,
  name,
  path,
}: {
  logo: React.ReactNode;
  name: string;
  path: string;
}) {
  const currentPath = usePathname();
  return (
    <li
      className={cn(
        "flex min-w-0 flex-1 rounded-xl",
        path == currentPath ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Link
        onClick={haptic}
        href={path}
        className={cn(
          "flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors",
          path == currentPath
            ? "bg-primary/10"
            : "hover:bg-secondary/70 active:bg-secondary",
        )}
      >
        <span className="flex size-5 items-center justify-center">{logo}</span>
        <span className="max-w-full truncate leading-none">{name}</span>
      </Link>
    </li>
  );
}
