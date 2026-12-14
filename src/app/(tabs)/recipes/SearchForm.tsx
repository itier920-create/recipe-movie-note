"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const isOld = searchParams.get("sort") === "old";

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

  function handleSort() {
    updateParams("sort", isOld ? "" : "old");
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-4">
      <KeywordInput
        initialKeyword={q}
        onSearch={(value) => updateParams("q", value)}
      />
      <Button
        type="button"
        variant="outline"
        onClick={handleSort}
        className="h-11 shrink-0 rounded-xl px-2 shadow-sm lg:px-4"
      >
        <ArrowUpDown />
        {isOld ? "古い順" : "新しい順"}
      </Button>
    </div>
  );
}

type KeywordInputProps = {
  initialKeyword: string;
  onSearch: (value: string) => void;
};

function KeywordInput({ initialKeyword, onSearch }: KeywordInputProps) {
  const [keyword, setKeyword] = useState(initialKeyword);
  // 打ち終わるのを待つタイマーの番号。描き直しても消えないように useRef にしまう
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelTimer() {
    if (timerRef.current) clearTimeout(timerRef.current);
  }

  function handleChange(value: string) {
    setKeyword(value);
    cancelTimer();
    timerRef.current = setTimeout(() => onSearch(value.trim()), 300);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    cancelTimer();
    onSearch(keyword.trim());
  }

  function handleClear() {
    cancelTimer();
    setKeyword("");
    onSearch("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="relative min-w-0 flex-1"
    >
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={keyword}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="名前や材料で検索"
        enterKeyHint="search"
        aria-label="レシピを検索"
        className={cn(
          "h-11 rounded-full bg-background px-8 shadow-sm placeholder:text-sm focus-visible:ring-orange-200",
          keyword && "border-orange-600",
        )}
      />
      {keyword && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="検索語を消す"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-orange-700"
        >
          <X className="size-4" />
        </button>
      )}
    </form>
  );
}
