import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { prisma } from "@/server/db";

import { RecipeForm } from "@/components/RecipeForm";

export default function Page({ params }: PageProps<"/recipes/[id]/edit">) {
  return (
    <main>
      <Suspense>
        <RecipeEdit params={params} />
      </Suspense>
    </main>
  );
}

async function RecipeEdit({
  params,
}: {
  params: Promise<{
    id: string;
  }>;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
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
  return <RecipeForm recipe={recipe} />;
}
