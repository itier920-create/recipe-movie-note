"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Category = { id: string; name: string };

type Props = {
  recipeId: string;
  allCategories: Category[];
  selectedIds: string[];
};

export function EditTagsButton({
  recipeId,
  allCategories,
  selectedIds,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [checkedIds, setCheckedIds] = useState(selectedIds);
  const [isSaving, setIsSaving] = useState(false);

  const [categories, setCategories] = useState(allCategories);
  const [newName, setNewName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // 開くたびに、チェックを今付いているタグにそろえる（キャンセルした分を戻す）
  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setCheckedIds(selectedIds);
    setOpen(nextOpen);
  }

  function toggle(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = newName.trim();
    if (name === "") return;

    setIsAdding(true);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setIsAdding(false);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "タグを作れませんでした");
      return;
    }

    const created: Category = { id: data.id, name: data.name };
    setCategories((prev) =>
      prev.some((c) => c.id === created.id)
        ? prev
        : [...prev, created].sort((a, b) => a.name.localeCompare(b.name, "ja")),
    );
    setCheckedIds((prev) =>
      prev.includes(created.id) ? prev : [...prev, created.id],
    );
    setNewName("");
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "タグを削除できませんでした");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setCheckedIds((prev) => prev.filter((x) => x !== id));
    router.refresh();
  }

  async function handleSave() {
    setIsSaving(true);
    const res = await fetch(`/api/recipes/${recipeId}/categories`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryIds: checkedIds }),
    });
    setIsSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "タグを保存できませんでした");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger aria-label="タグを編集">
        <Pencil className="size-5" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>タグを編集</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleAdd} className="flex items-center gap-2 px-4">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="新しいタグを追加"
            maxLength={15}
            aria-label="新しいタグの名前"
          />
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            disabled={isAdding}
            aria-label="タグを追加"
          >
            <Plus />
          </Button>
        </form>
        <div className="flex justify-end px-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setCheckedIds([])}
            disabled={checkedIds.length === 0}
            className="text-orange-700"
          >
            全てクリア
          </Button>
        </div>
        <ul className="flex-1 overflow-y-auto px-4">
          {categories.length === 0 && (
            <li className="text-sm text-gray-400">タグはまだありません</li>
          )}
          {categories.map((category) => (
            <li key={category.id} className="flex items-center justify-between">
              <label className="flex flex-1 items-center gap-3 py-2">
                <input
                  type="checkbox"
                  className="size-4 accent-orange-600"
                  checked={checkedIds.includes(category.id)}
                  onChange={() => toggle(category.id)}
                />
                {category.name}
              </label>
              <AlertDialog>
                <AlertDialogTrigger aria-label={`${category.name}を削除`}>
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>タグの削除</AlertDialogTitle>
                    <AlertDialogDescription>
                      「{category.name}
                      」を削除しますか？このタグが付いたレシピからも外れます。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>キャンセル</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => handleDelete(category.id)}
                    >
                      削除
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </li>
          ))}
        </ul>
        <SheetFooter className="flex-row justify-end">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            キャンセル
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            保存
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
