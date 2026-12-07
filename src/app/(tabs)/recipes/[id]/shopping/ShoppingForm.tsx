"use client";
import { Button } from "@/components/ui/button";
import type { Ingredient } from "@/generated/prisma/browser";
import { scaleAmountText } from "@/lib/amount";
import { ArrowLeft, Minus, Plus } from "lucide-react";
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

export default function ShoppingForm({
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
    const ratio = targetServings / servings;
    const items = ingredients
      .filter((ingredient) => checkedIds.includes(ingredient.id))
      .map((ingredient) => ({
        name: ingredient.name,
        quantity:
          ingredient.quantity === null ? null : ingredient.quantity * ratio,
        unit: ingredient.unit,
        amountText: displayAmount(ingredient),
      }));

    const res = await fetch("/api/shopping-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipeId, items }),
    });
    if (!res.ok) {
      alert("保存できませんでした");
      return;
    }
    toast("買い物リストに追加しました", {
      action: {
        label: "開く",
        onClick: () => router.push("/shopping"),
      },
    });
    router.push(`/recipes/${recipeId}`);
  }
  return (
    <div className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-2">
        <Link href={`/recipes/${recipeId}`} aria-label="レシピに戻る">
          <ArrowLeft className="size-6" />
        </Link>
        <Button
          type="button"
          onClick={handleSave}
          className="bg-orange-600 text-white hover:bg-orange-700"
        >
          追加
        </Button>
      </div>
      <div className="space-y-2 px-4 py-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="w-fit rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
          元のレシピ {servings}人分
        </p>
      </div>
      <div className="space-y-4 px-4 py-4">
        <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
          何人分作りますか？
        </h2>
        <div className="flex items-center justify-center gap-6">
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="rounded-full"
            onClick={() =>
              setTargetServings(Math.max(0.5, targetServings - 0.5))
            }
            aria-label="減らす"
          >
            <Minus />
          </Button>

          <span className="min-w-20 text-center text-2xl font-bold">
            {targetServings}人分
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="rounded-full"
            onClick={() => setTargetServings(targetServings + 0.5)}
            aria-label="増やす"
          >
            <Plus />
          </Button>
        </div>
      </div>

      <div className="space-y-2 px-4 py-4">
        <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
          材料
        </h2>
        <ul>
          {ingredients.map((ingredient) => (
            <li key={ingredient.id} className="border-b border-dotted">
              <label
                className={`flex items-center gap-3 py-2 ${
                  checkedIds.includes(ingredient.id)
                    ? ""
                    : "text-gray-400 line-through"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checkedIds.includes(ingredient.id)}
                  onChange={() => toggle(ingredient.id)}
                  className="size-5 accent-orange-600"
                />
                <span className="flex-1">{ingredient.name}</span>
                <span>{displayAmount(ingredient)}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
