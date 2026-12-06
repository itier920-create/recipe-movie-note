"use client";
import { Button } from "@/components/ui/button";
import { formatTime, parseTime } from "@/lib/time";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

type RecipeFormProps = {
  recipe?: {
    id: string;
    title: string;
    servings: number;
    ingredients: { name: string; amountText: string }[];
    steps: { text: string; startSeconds: number | null }[];
  };
};

export default function RecipeForm({ recipe }: RecipeFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(recipe?.title ?? "");
  const [videoId, setVideoId] = useState("");
  const [servings, setServings] = useState(
    recipe ? String(recipe.servings) : "",
  );
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [ingredients, setIngredients] = useState(
    recipe?.ingredients ?? [{ name: "", amountText: "" }],
  );
  const [steps, setSteps] = useState(
    recipe?.steps.map((step) => ({
      text: step.text,
      startTime:
        step.startSeconds === null ? "" : formatTime(step.startSeconds),
    })) ?? [{ text: "", startTime: "" }],
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const endpoint = recipe ? `/api/recipes/${recipe.id}` : "/api/recipes";
    const method = recipe ? "PUT" : "POST";
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          videoId: videoId || undefined,
          servings: servings ? Number(servings) : undefined,
          ingredients: ingredients.filter((item) => item.name !== ""),
          steps: steps
            .filter((item) => item.text !== "")
            .map((item) => ({
              text: item.text,
              startSeconds: parseTime(item.startTime) ?? undefined,
            })),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push(`/recipes/${data.id}`);
      } else {
        alert(data.error);
      }
    } catch {
      alert("登録に失敗しました。時間をおいてもう一度試してください");
    }
  }

  async function handleExtract() {
    setIsExtracting(true);
    try {
      const res = await fetch("/api/recipes/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (res.ok) {
        setTitle(data.title);
        setVideoId(data.videoId);
        setServings(data.servings === null ? "" : String(data.servings));
        setIngredients(data.ingredients);
        setSteps(
          data.steps.map((step: { text: string }) => ({
            text: step.text,
            startTime: "",
          })),
        );
      } else {
        alert(data.error);
      }
    } catch {
      alert(
        "レシピの取り出しに失敗しました。時間をおいてもう一度試してください",
      );
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {recipe && (
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-2">
          <Link href={`/recipes/${recipe.id}`} aria-label="レシピに戻る">
            <ArrowLeft className="size-6" />
          </Link>
          <Button type="submit">保存</Button>
        </div>
      )}
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="YouTube の URL"
      />
      <button type="button" onClick={handleExtract} disabled={isExtracting}>
        {isExtracting ? "取り出し中..." : "AIで取り出す"}
      </button>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      {!recipe && (
        <input value={videoId} onChange={(e) => setVideoId(e.target.value)} />
      )}
      <input
        type="number"
        value={servings}
        onChange={(e) => setServings(e.target.value)}
        placeholder="何人分"
      />
      {ingredients.map((item, index) => (
        <div key={index}>
          <input
            value={item.name}
            onChange={(e) =>
              setIngredients(
                ingredients.map((row, i) =>
                  i === index ? { ...row, name: e.target.value } : row,
                ),
              )
            }
            placeholder="材料名"
          />
          <input
            value={item.amountText}
            onChange={(e) =>
              setIngredients(
                ingredients.map((row, i) =>
                  i === index ? { ...row, amountText: e.target.value } : row,
                ),
              )
            }
            placeholder="分量"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setIngredients([...ingredients, { name: "", amountText: "" }])
        }
      >
        材料を追加
      </button>
      {steps.map((item, index) => (
        <div key={index}>
          <textarea
            value={item.text}
            onChange={(e) =>
              setSteps(
                steps.map((row, i) =>
                  i === index ? { ...row, text: e.target.value } : row,
                ),
              )
            }
            placeholder="手順"
          />
          <input
            value={item.startTime}
            onChange={(e) =>
              setSteps(
                steps.map((row, i) =>
                  i === index ? { ...row, startTime: e.target.value } : row,
                ),
              )
            }
            placeholder="動画の時間（例：1:23）"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => setSteps([...steps, { text: "", startTime: "" }])}
      >
        手順を追加
      </button>
      {!recipe && <button type="submit">登録</button>}
    </form>
  );
}
