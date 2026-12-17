import { auth } from "@/auth";
import { Prisma } from "@/generated/prisma/client";
import { parseAmountText } from "@/lib/amount";
import { prisma } from "@/server/db";

type CreateRecipeBody = {
  title: string;
  videoId?: string;
  servings?: number;
  ingredients: {
    name: string;
    amountText: string;
    isSeasoning: boolean;
  }[];
  steps: {
    text: string;
    startSeconds?: number;
  }[];
};

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json(
      { error: "デモでは登録・編集はできません" },
      { status: 403 },
    );
  }

  const body: CreateRecipeBody = await request.json();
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

  try {
    const recipe = await prisma.recipe.create({
      data: {
        userId: session.user.id,
        title: body.title,
        videoId: body.videoId,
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
            ...item,
            sortOrder: index,
          })),
        },
      },
      include: { ingredients: true, steps: true },
    });
    return Response.json(recipe, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "この動画はすでに登録されています" },
        { status: 409 },
      );
    }
    throw error;
  }
}
