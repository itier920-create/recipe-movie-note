"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { recipeFormSchema } from "@/lib/recipeSchema";
import { Button } from "@/components/ui/button";
import { formatTime, parseTime } from "@/lib/time";
import {
  ChevronLeft,
  Clock,
  LoaderCircle,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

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
  const { bfcacheId } = useRouter();

  return <RecipeFormContent key={bfcacheId} recipe={recipe} />;
}

function RecipeFormContent({ recipe }: RecipeFormProps) {
  const router = useRouter();
  const [videoId, setVideoId] = useState("");
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);

  const { register, formState, handleSubmit, setValue, control } = useForm({
    resolver: zodResolver(recipeFormSchema),
    mode: "onTouched",
    defaultValues: {
      title: recipe?.title ?? "",
      servings: recipe?.servings,
      ingredients: recipe?.ingredients ?? [{ name: "", amountText: "" }],
      steps: recipe?.steps.map((step) => ({
        text: step.text,
        startTime:
          step.startSeconds === null ? "" : formatTime(step.startSeconds),
      })) ?? [{ text: "", startTime: "" }],
    },
  });
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "ingredients",
  });
  const stepRows = useFieldArray({ control, name: "steps" });

  async function onSubmit({
    title,
    servings,
    ingredients,
    steps,
  }: {
    title: string;
    servings?: number;
    ingredients: { name: string; amountText: string }[];
    steps: { text: string; startTime: string }[];
  }) {
    const endpoint = recipe ? `/api/recipes/${recipe.id}` : "/api/recipes";
    const method = recipe ? "PUT" : "POST";
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          videoId: videoId || undefined,
          servings,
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
        toast.error(data.error);
      }
    } catch {
      toast.error("登録に失敗しました。時間をおいてもう一度試してください");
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
        setValue("title", data.title, { shouldValidate: true });
        setVideoId(data.videoId);
        setValue("servings", data.servings ?? undefined, {
          shouldValidate: true,
        });
        replace(data.ingredients);
        stepRows.replace(
          data.steps.map((step: { text: string }) => ({
            text: step.text,
            startTime: "",
          })),
        );
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error(
        "レシピの取り出しに失敗しました。時間をおいてもう一度試してください",
      );
    } finally {
      setIsExtracting(false);
    }
  }

  const ingredientGrid =
    "grid grid-cols-[minmax(0,1fr)_34%_2.75rem] items-center gap-1 sm:gap-2";
  const addButton =
    "h-12 w-full rounded-xl border-dashed border-orange-500 bg-transparent text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:border-orange-400 dark:text-orange-300 dark:hover:bg-orange-950";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="min-h-[calc(100dvh-7rem)] bg-[var(--form-bg)] [--form-bg:#faf1e6] dark:[--form-bg:var(--background)] [&_input]:scroll-my-28 [&_textarea]:scroll-my-28"
    >
      <div className="sticky top-0 z-10 bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 lg:gap-8 px-3 pt-3 pb-7 sm:px-4 lg:px-8">
          <Link
            href={recipe ? `/recipes/${recipe.id}` : "/recipes"}
            className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {recipe ? "詳細に戻る" : "一覧に戻る"}
          </Link>
          <h1 className="flex-1 text-center text-lg font-bold sm:text-xl lg:text-2xl">
            {recipe ? "レシピを編集" : "レシピを登録"}
          </h1>
          <Button
            type="submit"
            disabled={formState.isSubmitting}
            className="h-11 rounded-full bg-white px-5 text-base font-bold text-orange-700 hover:bg-orange-50"
          >
            {formState.isSubmitting ? "保存中" : "保存"}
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

      <div className="mx-auto max-w-6xl space-y-4 px-3 pt-3 pb-6 sm:px-4 lg:space-y-5 lg:px-8">
        {!recipe && (
          <div className="space-y-2 rounded-2xl bg-card p-4 shadow-sm lg:p-6">
            <Label
              htmlFor="video-url"
              className="text-orange-700 dark:text-orange-300"
            >
              YouTubeのURL
            </Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="video-url"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://youtu.be/..."
                className="h-12 sm:flex-1"
              />
              <Button
                type="button"
                onClick={handleExtract}
                disabled={isExtracting}
                className="h-12 rounded-full bg-orange-600 px-6 text-base font-bold text-white hover:bg-orange-700"
              >
                {isExtracting ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                {isExtracting ? "取り出し中..." : "AIで取り出す"}
              </Button>
            </div>
            <div role="status" className="empty:hidden">
              {isExtracting && "取り出しに少し時間がかかります。"}
            </div>
          </div>
        )}

        <div className="grid gap-4 rounded-2xl bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto] lg:gap-8 lg:p-6">
          <div className="space-y-2">
            <Label htmlFor="title">レシピ名</Label>
            <Input
              id="title"
              {...register("title")}
              placeholder="レシピ名を入力してください"
              aria-invalid={!!formState.errors.title}
              aria-describedby={
                formState.errors.title ? "title-error" : undefined
              }
              className="h-11"
            />
            {formState.errors.title && (
              <p id="title-error" className="text-sm text-destructive">
                {formState.errors.title.message}
              </p>
            )}
          </div>
          <div className="space-y-2 sm:border-l sm:pl-6">
            <Label htmlFor="servings">人数</Label>
            <div className="flex items-center gap-2">
              <Input
                id="servings"
                type="number"
                step={0.5}
                min={0.5}
                {...register("servings", {
                  setValueAs: (value) =>
                    value === "" ? undefined : Number(value),
                })}
                aria-invalid={!!formState.errors.servings}
                aria-describedby={
                  formState.errors.servings ? "servings-error" : undefined
                }
                className="h-11 w-24"
              />
              <span>人分</span>
            </div>
            {formState.errors.servings && (
              <p id="servings-error" className="text-sm text-destructive">
                {formState.errors.servings.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
          <section className="space-y-3 rounded-2xl bg-card p-4 shadow-sm lg:p-6">
            <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
              材料
            </h2>
            <div className="space-y-2">
              <div className={ingredientGrid} aria-hidden="true">
                <span className="text-sm font-medium">材料名</span>
                <span className="text-sm font-medium">分量</span>
              </div>
              {fields.map((item, index) => (
                <div key={item.id} className={ingredientGrid}>
                  <Input
                    {...register(`ingredients.${index}.name`)}
                    placeholder="例:パスタ"
                    aria-label={`材料${index + 1}の名前`}
                    aria-invalid={!!formState.errors.ingredients?.[index]?.name}
                    aria-describedby={
                      formState.errors.ingredients?.[index]?.name
                        ? `ingredient-name-error-${index}`
                        : undefined
                    }
                    className="h-11"
                  />
                  <Input
                    {...register(`ingredients.${index}.amountText`, {
                      deps: `ingredients.${index}.name`,
                    })}
                    placeholder="例:200g"
                    aria-label={`材料${index + 1}の分量`}
                    aria-invalid={
                      !!formState.errors.ingredients?.[index]?.amountText
                    }
                    aria-describedby={
                      formState.errors.ingredients?.[index]?.amountText
                        ? `ingredient-amount-error-${index}`
                        : undefined
                    }
                    className="h-11"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    aria-label={`材料${index + 1}を消す`}
                  >
                    <Trash2 />
                  </Button>
                  {formState.errors.ingredients?.[index]?.name && (
                    <p
                      id={`ingredient-name-error-${index}`}
                      className="col-span-full text-sm text-destructive"
                    >
                      {formState.errors.ingredients[index].name.message}
                    </p>
                  )}
                  {formState.errors.ingredients?.[index]?.amountText && (
                    <p
                      id={`ingredient-amount-error-${index}`}
                      className="col-span-full text-sm text-destructive"
                    >
                      {formState.errors.ingredients[index].amountText.message}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: "", amountText: "" })}
              className={addButton}
            >
              <Plus data-icon="inline-start" />
              材料を追加
            </Button>
          </section>

          <section className="space-y-4 rounded-2xl bg-card p-4 shadow-sm lg:p-6">
            <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
              手順
            </h2>
            <p className="text-sm text-muted-foreground">
              動画の時間は数字だけでも入力できます（例：123 → 1:23）。
            </p>
            {stepRows.fields.map((item, index) => (
              <div key={item.id} className="flex items-start gap-2">
                <span className="mt-2 flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <Textarea
                    {...register(`steps.${index}.text`)}
                    className="min-h-20"
                    placeholder="調理手順を入力してください"
                    aria-label={`手順${index + 1}`}
                    aria-invalid={!!formState.errors.steps?.[index]?.text}
                    aria-describedby={
                      formState.errors.steps?.[index]?.text
                        ? `step-text-error-${index}`
                        : undefined
                    }
                  />
                  {formState.errors.steps?.[index]?.text && (
                    <p
                      id={`step-text-error-${index}`}
                      className="text-sm text-destructive"
                    >
                      {formState.errors.steps[index].text.message}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex flex-wrap items-center gap-2 text-sm">
                      <Clock aria-hidden className="size-4" />
                      動画の時間
                      <Input
                        {...register(`steps.${index}.startTime`, {
                          deps: `steps.${index}.text`,
                          onBlur: (e) => {
                            const seconds = parseTime(e.target.value);
                            if (seconds !== null) {
                              setValue(
                                `steps.${index}.startTime`,
                                formatTime(seconds),
                                { shouldValidate: true },
                              );
                            }
                          },
                        })}
                        inputMode="numeric"
                        placeholder="00:00"
                        aria-label={`手順${index + 1}の動画の時間`}
                        aria-invalid={
                          !!formState.errors.steps?.[index]?.startTime
                        }
                        aria-describedby={
                          formState.errors.steps?.[index]?.startTime
                            ? `step-time-error-${index}`
                            : undefined
                        }
                        className="h-11 w-24"
                      />
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11 shrink-0"
                      onClick={() => stepRows.remove(index)}
                      disabled={stepRows.fields.length === 1}
                      aria-label={`手順${index + 1}を消す`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  {formState.errors.steps?.[index]?.startTime && (
                    <p
                      id={`step-time-error-${index}`}
                      className="text-sm text-destructive"
                    >
                      {formState.errors.steps[index].startTime.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => stepRows.append({ text: "", startTime: "" })}
              className={addButton}
            >
              <Plus data-icon="inline-start" />
              手順を追加
            </Button>
          </section>
        </div>
      </div>
    </form>
  );
}
