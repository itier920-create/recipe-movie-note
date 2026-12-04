"use client";

import type { Ingredient } from "@/generated/prisma/browser";
import { scaleAmountText } from "@/lib/amount";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  recipeId: string;
  servings: number;
  ingredients: Ingredient[];
};

export default function ShoppingForm({
  recipeId,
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
    <div>
      <p>何人分作りますか？</p>
      <div>
        <button
          type="button"
          onClick={() => setTargetServings(Math.max(0.5, targetServings - 0.5))}
        >
          -
        </button>
        <span>{targetServings}人分</span>
        <button
          type="button"
          onClick={() => setTargetServings(targetServings + 0.5)}
        >
          +
        </button>
      </div>
      <ul>
        {ingredients.map((ingredient) => (
          <li key={ingredient.id}>
            <label>
              <input
                type="checkbox"
                checked={checkedIds.includes(ingredient.id)}
                onChange={() => toggle(ingredient.id)}
              />
              {ingredient.name} {displayAmount(ingredient)}
            </label>
          </li>
        ))}
      </ul>
      <button type="button" onClick={handleSave}>
        買い物リストに追加
      </button>
    </div>
  );
}
