"use client";
import { Button } from "@/components/ui/button";
import { formatTime, parseTime } from "@/lib/time";
import { ArrowLeft, LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RecipeFormProps = {
  recipe?: {
    id: string;
    title: string;
    servings: number;
    ingredients: { name: string; amountText: string }[];
    steps: { text: string; startSeconds: number | null }[];
  };
};

export function RecipeForm({ recipe }: RecipeFormProps) {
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
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-2">
        <Link
          href={recipe ? `/recipes/${recipe.id}` : "/recipes"}
          aria-label={recipe ? "レシピに戻る" : "一覧に戻る"}
        >
          <ArrowLeft className="size-6" />
        </Link>
        <Button
          type="submit"
          className="bg-orange-600 text-white hover:bg-orange-700"
        >
          保存
        </Button>
      </div>
      {!recipe && (
        <div className="space-y-2 bg-orange-50 px-4 py-4">
          <p aria-live="polite" className="text-sm text-orange-700">
            {isExtracting
              ? "取り出し中...（少し時間がかかります）"
              : "YouTube の URL から AI で取り出す"}
          </p>
          <div className="flex gap-2">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtu.be/..."
              className="bg-white"
            />
            <Button
              type="button"
              size="icon"
              onClick={handleExtract}
              disabled={isExtracting}
              aria-label="AIで取り出す"
              className="bg-orange-600 text-white hover:bg-orange-700"
            >
              {isExtracting ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Sparkles />
              )}
            </Button>
          </div>
        </div>
      )}
      <div className="space-y-4 px-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="title">レシピ名</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="servings">何人分</Label>
          <div className="flex items-center gap-2">
            <Input
              id="servings"
              type="number"
              step={0.5}
              min={0.5}
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-20"
            />
            <span>人分</span>
          </div>
        </div>
      </div>
      <div className="space-y-2 px-4 py-4">
        <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
          材料
        </h2>
        {ingredients.map((item, index) => (
          <div key={index} className="flex gap-2">
            <Input
              value={item.name}
              onChange={(e) =>
                setIngredients(
                  ingredients.map((row, i) =>
                    i === index ? { ...row, name: e.target.value } : row,
                  ),
                )
              }
              placeholder="パスタ"
              aria-label="材料名"
              className="flex-1"
            />
            <Input
              value={item.amountText}
              onChange={(e) =>
                setIngredients(
                  ingredients.map((row, i) =>
                    i === index ? { ...row, amountText: e.target.value } : row,
                  ),
                )
              }
              placeholder="200g"
              aria-label="分量"
              className="w-28"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setIngredients(ingredients.filter((_, i) => i !== index))
              }
              disabled={ingredients.length === 1}
              aria-label="この材料を消す"
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setIngredients([...ingredients, { name: "", amountText: "" }])
          }
          className="w-full border-dashed text-muted-foreground"
        >
          <Plus data-icon="inline-start" />
          材料を追加
        </Button>
      </div>
      <div className="space-y-2 px-4 py-4">
        <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
          手順
        </h2>
        {steps.map((item, index) => (
          <div key={index} className="flex items-start gap-2">
            <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <Textarea
                value={item.text}
                onChange={(e) =>
                  setSteps(
                    steps.map((row, i) =>
                      i === index ? { ...row, text: e.target.value } : row,
                    ),
                  )
                }
                placeholder="ベーコンを弱火で焼く"
                aria-label={`手順${index + 1}`}
              />
              <Input
                value={item.startTime}
                onChange={(e) =>
                  setSteps(
                    steps.map((row, i) =>
                      i === index ? { ...row, startTime: e.target.value } : row,
                    ),
                  )
                }
                placeholder="1:23"
                aria-label={`手順${index + 1}の動画の時間`}
                className="w-24"
              />
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setSteps([...steps, { text: "", startTime: "" }])}
          className="w-full border-dashed text-muted-foreground"
        >
          <Plus data-icon="inline-start" />
          手順を追加
        </Button>
      </div>
    </form>
  );
}
