import { auth } from "@/auth";
import { prisma } from "@/server/db";

type UpdateCategoriesBody = {
  categoryIds: string[];
};

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/recipes/[id]/categories">,
) {
  const { id } = await ctx.params;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }
  const userId = session.user.id;

  const recipe = await prisma.recipe.findUnique({ where: { id } });
  if (!recipe || recipe.userId !== userId) {
    return Response.json({ error: "レシピが見つかりません" }, { status: 404 });
  }

  const body: UpdateCategoriesBody = await request.json();
  if (!Array.isArray(body.categoryIds)) {
    return Response.json(
      { error: "タグを正しく送ってください" },
      { status: 400 },
    );
  }
  const categoryIds = [...new Set(body.categoryIds)];

  const ownCount = await prisma.category.count({
    where: { id: { in: categoryIds }, userId },
  });
  if (ownCount !== categoryIds.length) {
    return Response.json({ error: "タグが見つかりません" }, { status: 400 });
  }

  const updated = await prisma.recipe.update({
    where: { id },
    data: {
      categories: {
        set: categoryIds.map((categoryId) => ({ id: categoryId })),
      },
    },
    include: { categories: true },
  });
  return Response.json(updated.categories);
}
