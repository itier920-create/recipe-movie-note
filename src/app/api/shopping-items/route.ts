import { auth } from "@/auth";
import { prisma } from "@/server/db";

type CreateShoppingItemsBody = {
  recipeId: string;
  items: {
    name: string;
    quantity?: number;
    unit?: string;
    amountText: string;
  }[];
};

type UpdateShoppingItemsBody = {
  ids: string[];
  isChecked: boolean;
};

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }
  const userId = session.user.id;
  const body: CreateShoppingItemsBody = await request.json();

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return Response.json(
      { error: "材料を1つ以上選んでください" },
      { status: 400 },
    );
  }

  if (body.items.some((item) => item.name === "")) {
    return Response.json(
      { error: "材料名が空のものがあります" },
      { status: 400 },
    );
  }
  const recipe = await prisma.recipe.findFirst({
    where: { id: body.recipeId, userId },
  });
  if (!recipe) {
    return Response.json({ error: "レシピが見つかりません" }, { status: 404 });
  }
  const result = await prisma.shoppingItem.createMany({
    data: body.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      amountText: item.amountText,
      userId: userId,
      recipeId: recipe.id,
    })),
  });
  return Response.json({ count: result.count }, { status: 201 });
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
  const body: UpdateShoppingItemsBody = await request.json();

  if (!Array.isArray(body.ids) || body.ids.length === 0) {
    return Response.json(
      { error: "変更する材料を選んでください" },
      { status: 400 },
    );
  }
  if (typeof body.isChecked !== "boolean") {
    return Response.json(
      { error: "チェックの状態が正しくありません" },
      { status: 400 },
    );
  }

  const result = await prisma.shoppingItem.updateMany({
    where: { id: { in: body.ids }, userId },
    data: { isChecked: body.isChecked },
  });
  return Response.json({ count: result.count });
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
