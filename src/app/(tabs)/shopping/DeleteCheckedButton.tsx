"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  hasChecked: boolean;
};

// チェックした材料をまとめて削除して、一覧を取り直す
export function DeleteCheckedButton({ hasChecked }: Props) {
  const router = useRouter();

  async function handleClick() {
    const res = await fetch("/api/shopping-items", { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "削除できませんでした");
      return;
    }
    toast("チェック済みの材料を削除しました");
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="destructive"
      disabled={!hasChecked}
      onClick={handleClick}
      className="min-h-11 rounded-full bg-red-50 px-3 text-sm font-semibold text-red-700 hover:bg-red-100 dark:bg-red-950 dark:text-red-200 dark:hover:bg-red-900"
    >
      <Trash2 />
      チェック済みを削除
    </Button>
  );
}
