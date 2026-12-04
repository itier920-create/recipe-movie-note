import { auth } from "@/auth";
import { prisma } from "@/server/db";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ShoppingForm from "./ShoppingForm";

export default function Page({ params }: PageProps<"/recipes/[id]/shopping">) {
  return (
    <main>
      <Suspense>
        <ShoppingAdd params={params} />
      </Suspense>
    </main>
  );
}

async function ShoppingAdd({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const recipe = await prisma.recipe.findFirst({
    where: { id, userId: session.user.id },
    include: { ingredients: { orderBy: { sortOrder: "asc" } } },
  });
  if (!recipe) {
    notFound();
  }
  return (
    <div>
      <h1>{recipe.title}</h1>
      <p>元のレシピ: {recipe.servings}人分</p>
      <ShoppingForm
        recipeId={recipe.id}
        servings={recipe.servings}
        ingredients={recipe.ingredients}
      ></ShoppingForm>
    </div>
  );
}
