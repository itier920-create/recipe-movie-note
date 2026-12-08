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
      toast.error("削除できませんでした");
      return;
    }
    toast("チェックした物を削除しました");
    router.refresh();
  }

  return (
    <Button variant="destructive" disabled={!hasChecked} onClick={handleClick}>
      <Trash2 />
      チェックした物を削除
    </Button>
  );
}
