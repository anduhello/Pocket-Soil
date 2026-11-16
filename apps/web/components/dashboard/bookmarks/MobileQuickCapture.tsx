"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n/client";
import { Plus } from "lucide-react";

import EditorCard from "./EditorCard";

/** A persistent small-screen capture entry point for the P0 mobile workflow. */
export default function MobileQuickCapture() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="icon"
        onClick={() => setOpen(true)}
        className="size-10 shrink-0 rounded-xl sm:hidden"
        aria-label={t("seedbed.add")}
        title={t("seedbed.add")}
      >
        <Plus className="size-5" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[min(42rem,calc(100dvh-1.5rem))] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("seedbed.add")}</DialogTitle>
            <DialogDescription>{t("editor.placeholder_v2")}</DialogDescription>
          </DialogHeader>
          <EditorCard />
        </DialogContent>
      </Dialog>
    </>
  );
}
