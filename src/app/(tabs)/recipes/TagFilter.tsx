"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TagFilterProps = {
  categories: { id: string; name: string }[];
};

export function TagFilter({ categories }: TagFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedIds = (searchParams.get("tag") ?? "")
    .split(",")
    .filter((id) => id);
  const [isOpen, setIsOpen] = useState(selectedIds.length > 0);

  // 押したタグが選ばれていれば外し、なければ足して、URL の tag を書き換える
  function toggleTag(id: string) {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((selectedId) => selectedId !== id)
      : [...selectedIds, id];
    const params = new URLSearchParams(searchParams);
    if (nextIds.length > 0) {
      params.set("tag", nextIds.join(","));
    } else {
      params.delete("tag");
    }
    const query = params.toString();
    router.replace(query ? `/recipes?${query}` : "/recipes");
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
          "shrink-0",
          selectedIds.length > 0 &&
            "border-orange-600 bg-orange-100 text-orange-700",
        )}
      >
        <Tag />
      </Button>
      {isOpen && (
        <div className="flex basis-full gap-2 overflow-x-auto">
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
                    "flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-sm",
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
