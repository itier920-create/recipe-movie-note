import { auth } from "@/auth";
import { Prisma } from "@/generated/prisma/client";
import { parseAmountText } from "@/lib/amount";
import { recipeSchema } from "@/lib/recipeSchema";
import { prisma } from "@/server/db";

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

  const result = recipeSchema.safeParse(await request.json());
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const body = result.data;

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
