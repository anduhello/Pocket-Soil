import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import MobileQuickCapture from "@/components/dashboard/bookmarks/MobileQuickCapture";
import HeaderActions from "./HeaderActions";
import ProfileOptions from "@/components/dashboard/header/ProfileOptions";
import WalletPill from "@/components/dashboard/header/WalletPill";
import { SearchInput } from "@/components/dashboard/search/SearchInput";
import KarakeepLogo from "@/components/KarakeepIcon";
import { getServerAuthSession } from "@/server/auth";

export default async function Header() {
  const session = await getServerAuthSession();
  if (!session) {
    redirect("/");
  }

  return (
    <header className="sticky left-0 right-0 top-0 z-50 flex h-14 w-full min-w-0 items-center gap-2 border-b bg-background px-3 sm:h-16 sm:gap-3 sm:px-4">
      <div className="hidden shrink-0 items-center sm:flex">
        <Link href={"/dashboard/bookmarks"} className="w-[188px]">
          <KarakeepLogo height={38} />
        </Link>
      </div>
      <Link
        href="/dashboard/bookmarks"
        aria-label="Pocket Soil"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-secondary sm:hidden"
      >
        <Image
          src="/seedbed/little-soil-mark.png"
          alt=""
          width={28}
          height={28}
          className="size-7 object-contain"
          priority
        />
      </Link>
      <div className="flex min-w-0 flex-1 gap-2">
        <SearchInput className="rounded-xl bg-card sm:rounded-md" />
        <HeaderActions />
      </div>
      <MobileQuickCapture />
      <WalletPill />
      <div className="hidden sm:block">
        <LanguageSwitcher />
      </div>
      <div className="flex shrink-0 items-center">
        <ProfileOptions />
      </div>
    </header>
  );
}
