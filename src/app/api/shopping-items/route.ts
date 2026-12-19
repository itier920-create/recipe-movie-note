import { auth } from "@/auth";
import {
  createShoppingItemsSchema,
  updateShoppingItemsSchema,
} from "@/lib/shoppingItemSchema";
import { prisma } from "@/server/db";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }
  const userId = session.user.id;
  const result = createShoppingItemsSchema.safeParse(await request.json());
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const body = result.data;
  const recipe = await prisma.recipe.findFirst({
    where: { id: body.recipeId, userId },
  });
  if (!recipe) {
    return Response.json({ error: "レシピが見つかりません" }, { status: 404 });
  }
  const created = await prisma.shoppingItem.createMany({
    data: body.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      amountText: item.amountText,
      userId: userId,
      recipeId: recipe.id,
    })),
  });
  return Response.json({ count: created.count }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { error: "ログインしてください" },
      {
        status: 401,
      },
    );
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }
  const userId = session.user.id;
  const result = updateShoppingItemsSchema.safeParse(await request.json());
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const body = result.data;

  const updated = await prisma.shoppingItem.updateMany({
    where: { id: { in: body.ids }, userId },
    data: { isChecked: body.isChecked },
  });
  return Response.json({ count: updated.count });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }

  const result = await prisma.shoppingItem.deleteMany({
    where: { userId: session.user.id, isChecked: true },
  });
  return Response.json({ count: result.count });
}
