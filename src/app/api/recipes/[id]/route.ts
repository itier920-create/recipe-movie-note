import { auth } from "@/auth";
import { parseAmountText } from "@/lib/amount";
import { recipeSchema } from "@/lib/recipeSchema";
import { prisma } from "@/server/db";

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
  const result = recipeSchema.safeParse(await request.json());
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const body = result.data;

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
            isSeasoning: item.isSeasoning ?? false,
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
