import { auth } from "@/auth";
import { parseAmountText } from "@/lib/amount";
import { prisma } from "@/server/db";

type UpdateRecipeBody = {
  title: string;
  servings?: number;
  ingredients: { name: string; amountText: string }[];
  steps: { text: string; startSeconds?: number }[];
};

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/recipes/[id]">,
) {
  const { id } = await ctx.params;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }

  const recipe = await prisma.recipe.findUnique({ where: { id } });
  if (!recipe || recipe.userId !== session.user.id) {
    return Response.json({ error: "レシピが見つかりません" }, { status: 404 });
  }
  const body: UpdateRecipeBody = await request.json();
  if (!body.title) {
    return Response.json(
      { error: "タイトルを入力してください" },
      { status: 400 },
    );
  }
  if (!Array.isArray(body.ingredients) || !Array.isArray(body.steps)) {
    return Response.json(
      { error: "材料と手順を正しく送ってください" },
      { status: 400 },
    );
  }
  if (body.ingredients.some((item) => item.name === "")) {
    return Response.json(
      { error: "材料名を入力してください" },
      { status: 400 },
    );
  }
  if (body.steps.some((item) => item.text === "")) {
    return Response.json({ error: "手順を入力してください" }, { status: 400 });
  }
  const updated = await prisma.$transaction(async (tx) => {
    await tx.ingredient.deleteMany({ where: { recipeId: id } });
    await tx.recipeStep.deleteMany({ where: { recipeId: id } });

    return tx.recipe.update({
      where: { id },
      data: {
        title: body.title,
        servings: body.servings,
        ingredients: {
          create: body.ingredients.map((item, index) => ({
            name: item.name,
            amountText: item.amountText,
            ...parseAmountText(item.amountText),
            sortOrder: index,
          })),
        },
        steps: {
          create: body.steps.map((item, index) => ({
            text: item.text,
            startSeconds: item.startSeconds,
            sortOrder: index,
          })),
        },
      },
      include: { ingredients: true, steps: true },
    });
  });
  return Response.json(updated);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/recipes/[id]">,
) {
  const { id } = await ctx.params;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }

  const recipe = await prisma.recipe.findUnique({ where: { id } });
  if (!recipe || recipe.userId !== session.user.id) {
    return Response.json({ error: "レシピが見つかりません" }, { status: 404 });
  }

  await prisma.recipe.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
