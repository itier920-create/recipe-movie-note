import { auth } from "@/auth";
import { prisma } from "@/server/db";

type CreateCategoryBody = {
  name: string;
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
  const body: CreateCategoryBody = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (name === "") {
    return Response.json(
      { error: "タグ名を入力してください" },
      { status: 400 },
    );
  }
  if (name.length > 15) {
    return Response.json(
      { error: "タグ名は15文字以内にしてください" },
      { status: 400 },
    );
  }

  const category = await prisma.category.upsert({
    where: { userId_name: { userId, name } },
    update: {},
    create: { userId, name },
  });
  return Response.json(category, { status: 201 });
}
