"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, ListFilter, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string };

type TagFilterProps = {
  categories: Category[];
};

export function TagFilter({ categories }: TagFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedIds = (searchParams.get("tag") ?? "")
    .split(",")
    .filter((id) => id);
  const showTags = searchParams.get("showTags") === "1";
  const [isOpen, setIsOpen] = useState(selectedIds.length > 0 || showTags);

  // URLの「?」以降のうち、nameだけを書き換える(空なら消す)。他の条件は残す
  function updateParams(name: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    const query = params.toString();
    router.replace(query ? `/recipes?${query}` : "/recipes");
  }

  // 選んだタグの id を URL の tag に入れる(空なら tag を消す)
  function applyTags(ids: string[]) {
    updateParams("tag", ids.join(","));
  }

  // 押したタグが選ばれていれば外し、なければ足す
  function toggleTag(id: string) {
    applyTags(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="タグで絞り込む"
        aria-expanded={isOpen}
        className={cn(
          "size-11 shrink-0 rounded-full shadow-sm",
          selectedIds.length > 0 &&
            "border-orange-600 bg-orange-100 text-orange-700",
        )}
      >
        <Tag />
      </Button>
      {isOpen && (
        <div className="order-last flex min-w-0 basis-full items-center gap-2 overflow-x-auto">
          <TagSelectSheet
            categories={categories}
            selectedIds={selectedIds}
            onApply={applyTags}
          />
          <button
            type="button"
            onClick={() => updateParams("showTags", showTags ? "" : "1")}
            aria-label={showTags ? "カードのタグを隠す" : "カードのタグを表示"}
            aria-pressed={showTags}
            className={cn(
              "shrink-0 rounded-full border bg-background p-2.5",
              showTags && "border-orange-600 bg-orange-100 text-orange-700",
            )}
          >
            {showTags ? (
              <Eye className="size-4" />
            ) : (
              <EyeOff className="size-4" />
            )}
          </button>
          {categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              タグがまだありません
            </p>
          ) : (
            categories.map((category) => {
              const isSelected = selectedIds.includes(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => toggleTag(category.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex shrink-0 items-center gap-1 rounded-full border bg-background px-3 py-2 text-sm",
                    isSelected &&
                      "border-orange-600 bg-orange-100 text-orange-700",
                  )}
                >
                  {isSelected && <Check className="size-3.5" />}
                  {category.name}
                </button>
              );
            })
          )}
        </div>
      )}
    </>
  );
}

type TagSelectSheetProps = {
  categories: Category[];
  selectedIds: string[];
  onApply: (ids: string[]) => void;
};

// ☷ を押すと出る「タグを選択」画面。チェックしてから「適用」で絞り込む
function TagSelectSheet({
  categories,
  selectedIds,
  onApply,
}: TagSelectSheetProps) {
  const [open, setOpen] = useState(false);
  const [checkedIds, setCheckedIds] = useState(selectedIds);

  // 開くたびに、チェックを今の絞り込みにそろえる(キャンセルした分を戻す)
  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setCheckedIds(selectedIds);
    setOpen(nextOpen);
  }

  function toggle(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleApply() {
    onApply(checkedIds);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger
        aria-label="タグを選択"
        className="shrink-0 rounded-full border bg-background p-2.5"
      >
        <ListFilter className="size-4" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>タグを選択</SheetTitle>
        </SheetHeader>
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
            <li key={category.id}>
              <label className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  className="size-4 accent-orange-600"
                  checked={checkedIds.includes(category.id)}
                  onChange={() => toggle(category.id)}
                />
                {category.name}
              </label>
            </li>
          ))}
        </ul>
        <SheetFooter className="flex-row gap-3 border-t">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            className="h-12 flex-1 rounded-full text-base"
          >
            キャンセル
          </Button>
          <Button
            onClick={handleApply}
            className="h-12 flex-1 rounded-full bg-orange-700 text-base text-white hover:bg-orange-800"
          >
            適用
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
