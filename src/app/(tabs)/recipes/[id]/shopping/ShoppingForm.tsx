"use client";
import { Button } from "@/components/ui/button";
import type { Ingredient } from "@/generated/prisma/browser";
import { scaleAmountText } from "@/lib/amount";
import { ChevronLeft, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  recipeId: string;
  title: string;
  servings: number;
  ingredients: Ingredient[];
};

export default function ShoppingForm(props: Props) {
  const { bfcacheId } = useRouter();
  return <ShoppingFormContent key={bfcacheId} {...props} />;
}

function ShoppingFormContent({
  recipeId,
  title,
  servings,
  ingredients,
}: Props) {
  const [checkedIds, setCheckedIds] = useState(
    ingredients.map((ingredient) => ingredient.id),
  );
  const router = useRouter();
  const [targetServings, setTargetServings] = useState(servings);

  const [isSaving, setIsSaving] = useState(false);
  const selected = ingredients.filter((item) => checkedIds.includes(item.id));

  function toggle(id: string) {
    if (checkedIds.includes(id)) {
      setCheckedIds(checkedIds.filter((checkedId) => checkedId !== id));
    } else {
      setCheckedIds([...checkedIds, id]);
    }
  }

  function displayAmount(ingredient: Ingredient) {
    if (targetServings === servings) {
      return ingredient.amountText;
    }
    if (ingredient.quantity === null) {
      return ingredient.amountText;
    }
    return scaleAmountText(ingredient.amountText, targetServings / servings);
  }

  async function handleSave() {
    if (isSaving || selected.length === 0) return;
    const ratio = targetServings / servings;
    const items = selected.map((ingredient) => ({
      name: ingredient.name,
      quantity:
        ingredient.quantity === null ? null : ingredient.quantity * ratio,
      unit: ingredient.unit,
      amountText: displayAmount(ingredient),
    }));

    setIsSaving(true);
    try {
      const res = await fetch("/api/shopping-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId, items }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error ?? "保存できませんでした");
        return;
      }
      toast("買い物リストに追加しました", {
        action: {
          label: "開く",
          onClick: () => router.push("/shopping"),
        },
      });
      router.push(`/recipes/${recipeId}`);
    } catch {
      toast.error("通信に失敗しました。買い物リストを確認してください。");
    } finally {
      setIsSaving(false);
    }
  }

  const countButton =
    "size-12 shrink-0 rounded-full border-orange-500 bg-transparent text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:border-orange-400 dark:text-orange-300 dark:hover:bg-orange-950";

  return (
    <div className="min-h-[calc(100dvh-7rem)] bg-[var(--form-bg)] [--form-bg:#faf1e6] dark:[--form-bg:var(--background)]">
      <div className="sticky top-0 z-10 bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-1 px-3 pt-3 pb-7 sm:px-4 lg:px-8">
          <Link
            href={`/recipes/${recipeId}`}
            className="flex min-h-11 items-center gap-1 justify-self-start text-sm font-semibold"
          >
            <ChevronLeft className="size-4" aria-hidden />
            詳細に戻る
          </Link>
          <h1 className="text-center text-lg font-bold sm:text-xl lg:text-2xl">
            <span className="sm:hidden">材料を選択</span>
            <span className="hidden sm:inline">買い物リストに追加</span>
          </h1>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving || selected.length === 0}
            className="h-11 justify-self-end rounded-full bg-white px-4 text-base font-bold text-orange-700 hover:bg-orange-50 sm:px-5"
          >
            {isSaving ? "追加中" : "追加"}
          </Button>
        </div>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-5 w-full fill-[var(--form-bg)]"
          viewBox="0 0 430 40"
          preserveAspectRatio="none"
        >
          <path d="M0 24C75 12 110 53 210 33S349-8 430 10V40H0Z" />
        </svg>
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-4 px-3 pt-3 pb-6 sm:px-4 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:gap-5 lg:px-8 lg:pt-5">
        <section className="min-w-0 rounded-2xl bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:p-6">
          <h2 className="text-xl font-bold wrap-anywhere lg:text-2xl">
            {title}
          </h2>
          <p className="mt-2 w-fit rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-800 dark:bg-orange-950 dark:text-orange-200">
            元のレシピ {servings}人分
          </p>
          <div className="mt-4 border-t pt-4 lg:mt-6 lg:pt-6">
            <h3 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
              何人分作りますか？
            </h3>
            <div className="mt-4 flex items-center justify-center gap-4 sm:gap-8 lg:my-6">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className={countButton}
                disabled={isSaving || targetServings <= 0.5}
                onClick={() =>
                  setTargetServings(Math.max(0.5, targetServings - 0.5))
                }
                aria-label="0.5人分減らす"
              >
                <Minus className="size-5" />
              </Button>
              <span
                aria-live="polite"
                className="min-w-20 text-center text-2xl font-bold tabular-nums"
              >
                {targetServings}人分
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className={countButton}
                disabled={isSaving}
                onClick={() => setTargetServings(targetServings + 0.5)}
                aria-label="0.5人分増やす"
              >
                <Plus className="size-5" />
              </Button>
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl bg-card p-4 shadow-sm lg:p-6">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
              材料
            </h2>
            <span
              role="status"
              className="text-sm font-semibold text-orange-700 dark:text-orange-300"
            >
              {selected.length}品選択中
            </span>
          </div>
          <ul className="divide-y">
            {ingredients.map((ingredient) => {
              const checked = checkedIds.includes(ingredient.id);
              return (
                <li key={ingredient.id}>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2 lg:min-h-14">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isSaving}
                      onChange={() => toggle(ingredient.id)}
                      className="size-5 shrink-0 scroll-my-28 accent-orange-600"
                    />
                    <span
                      className={`flex min-w-0 flex-1 items-center justify-between gap-3 wrap-anywhere ${
                        checked ? "" : "text-muted-foreground line-through"
                      }`}
                    >
                      <span>{ingredient.name}</span>
                      <span className="max-w-[42%] shrink-0 text-right tabular-nums">
                        {displayAmount(ingredient)}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
