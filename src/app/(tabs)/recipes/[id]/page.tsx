import { ChevronLeft, Pencil, ShoppingCart, Tag } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { prisma } from "@/server/db";
import { RecipePlayer } from "@/components/RecipePlayer";
import { Button } from "@/components/ui/button";
import { DeleteRecipeButton } from "./DeleteRecipeButton";
import { EditTagsButton } from "./EditTagsButton";

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <main className="min-h-[calc(100dvh-7rem)] bg-[var(--detail-bg)] [--detail-bg:#faf1e6] dark:[--detail-bg:var(--background)]">
      <Suspense>
        <RecipeDetail params={params} />
      </Suspense>
    </main>
  );
}

async function RecipeDetail({
  params,
}: {
  params: Promise<{
    id: string;
  }>;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const allCategories = await prisma.category.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const recipe = await prisma.recipe.findFirst({
    where: { id: id, userId: session.user.id },
    include: {
      ingredients: { orderBy: { sortOrder: "asc" } },
      steps: { orderBy: { sortOrder: "asc" } },
      categories: { orderBy: { name: "asc" } },
    },
  });
  if (!recipe) {
    notFound();
  }

  return (
    <>
      <div className="relative bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-1 pb-5 lg:px-8">
          <Link
            href="/recipes"
            className="flex min-h-11 items-center gap-1 text-sm font-semibold"
          >
            <ChevronLeft className="size-4" aria-hidden />
            一覧に戻る
          </Link>
          <div className="flex gap-2">
            <Link
              href={`/recipes/${recipe.id}/edit`}
              aria-label="レシピを編集"
              className="grid size-11 place-items-center rounded-full hover:bg-white/15"
            >
              <Pencil className="size-5" aria-hidden />
            </Link>
            {!session.user.isGuest && (
              <DeleteRecipeButton id={recipe.id} title={recipe.title} />
            )}
          </div>
        </div>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-5 w-full fill-[var(--detail-bg)]"
          viewBox="0 0 430 40"
          preserveAspectRatio="none"
        >
          <path d="M0 24C75 12 110 53 210 33S349-8 430 10V40H0Z" />
        </svg>
      </div>
      <RecipePlayer
        videoId={recipe.videoId}
        title={recipe.title}
        steps={recipe.steps}
        summary={
          <div className="space-y-3 p-4 lg:p-5">
            <h1 className="text-xl leading-snug font-bold wrap-anywhere lg:text-2xl">
              {recipe.title}
            </h1>
            <p className="w-fit rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-900">
              {recipe.servings}人分
            </p>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Tag className="size-4" aria-hidden />
                  タグ
                </span>
                {recipe.categories.length === 0 ? (
                  <span className="text-muted-foreground">なし</span>
                ) : (
                  recipe.categories.map((category) => (
                    <span
                      key={category.id}
                      className="rounded-full bg-orange-100 px-2 py-1 wrap-anywhere text-orange-900"
                    >
                      {category.name}
                    </span>
                  ))
                )}
              </div>
              <EditTagsButton
                recipeId={recipe.id}
                allCategories={allCategories}
                selectedIds={recipe.categories.map((category) => category.id)}
              />
            </div>
          </div>
        }
      >
        <section className="rounded-2xl bg-card p-4 shadow-sm lg:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
              材料
            </h2>
            <Button
              asChild
              className="h-11 rounded-full bg-orange-700 px-3 text-sm text-white hover:bg-orange-800"
            >
              <Link href={`/recipes/${recipe.id}/shopping`}>
                <ShoppingCart aria-hidden />
                買い物リストに入れる
              </Link>
            </Button>
          </div>
          <ul className="mt-2 divide-y">
            {recipe.ingredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className="flex justify-between gap-4 py-2.5 wrap-anywhere"
              >
                <span>{ingredient.name}</span>
                <span className="max-w-1/2 text-right text-muted-foreground">
                  {ingredient.amountText}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </RecipePlayer>
    </>
  );
}
