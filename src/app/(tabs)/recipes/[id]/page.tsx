import { ChevronLeft, Pencil, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { prisma } from "@/server/db";
import { RecipePlayer } from "@/components/RecipePlayer";
import { Button } from "@/components/ui/button";
import { DeleteRecipeButton } from "./DeleteRecipeButton";

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <main>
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

  const recipe = await prisma.recipe.findFirst({
    where: { id: id, userId: session.user.id },
    include: {
      ingredients: { orderBy: { sortOrder: "asc" } },
      steps: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!recipe) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between px-4 pt-2 pb-4">
        <Link href="/recipes" className="flex items-center gap-1 text-sm">
          <ChevronLeft className="size-4" />
          一覧に戻る
        </Link>
        <div className="flex items-center gap-4">
          <Link href={`/recipes/${recipe.id}/edit`} aria-label="レシピを編集">
            <Pencil className="size-5" />
          </Link>
          <DeleteRecipeButton id={recipe.id} title={recipe.title} />
        </div>
      </div>
      <RecipePlayer
        videoId={recipe.videoId}
        title={recipe.title}
        steps={recipe.steps}
      >
        <h1 className="text-2xl font-bold">{recipe.title}</h1>
        <p className="w-fit rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
          {recipe.servings}人分
        </p>
        <div className="flex items-center justify-between">
          <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
            材料
          </h2>
          <Button asChild variant="outline" size="sm">
            <Link href={`/recipes/${recipe.id}/shopping`}>
              <ShoppingCart data-icon="inline-start" />
              買い物リストに入れる
            </Link>
          </Button>
        </div>
        <ul>
          {recipe.ingredients.map((ingredient) => (
            <li
              key={ingredient.id}
              className="flex justify-between border-b border-dotted py-2"
            >
              <span>{ingredient.name}</span>
              <span className="text-gray-600">{ingredient.amountText}</span>
            </li>
          ))}
        </ul>
      </RecipePlayer>
    </div>
  );
}
