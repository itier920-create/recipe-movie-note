import { Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { prisma } from "@/server/db";
import { RecipePlayer } from "@/components/RecipePlayer";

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
    <div>
      <Link href="/recipes">一覧に戻る</Link>
      <Link href={`/recipes/${recipe.id}/edit`} aria-label="レシピを編集">
        <Pencil />
      </Link>
      <RecipePlayer
        videoId={recipe.videoId}
        title={recipe.title}
        steps={recipe.steps}
      >
        <h1>{recipe.title}</h1>
        <p>{recipe.servings}人分</p>
        <h2>材料</h2>
        <Link href={`/recipes/${recipe.id}/shopping`}>
          買い物リストに入れる
        </Link>
        <ul>
          {recipe.ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              {ingredient.name} {ingredient.amountText}
            </li>
          ))}
        </ul>
      </RecipePlayer>
    </div>
  );
}
