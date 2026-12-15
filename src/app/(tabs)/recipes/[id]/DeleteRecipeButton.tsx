"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Props = {
  id: string;
  title: string;
};

// 確認ダイアログを出してから、レシピを削除して一覧画面へ戻る
export function DeleteRecipeButton({ id, title }: Props) {
  const router = useRouter();
  async function handleDelete() {
    const res = await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("削除できませんでした");
      return;
    }
    toast("レシピを削除しました");
    router.push("/recipes");
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        aria-label="レシピを削除"
        className="grid size-11 place-items-center rounded-full hover:bg-white/15"
      >
        <Trash2 className="size-5" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>レシピの削除</AlertDialogTitle>
          <AlertDialogDescription>
            「{title}」を削除しますか？この操作は元に戻せません。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            削除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
