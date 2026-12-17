import { auth } from "@/auth";
import { prisma } from "@/server/db";

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/categories/[id]">,
) {
  const { id } = await ctx.params;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "ログインしてください" }, { status: 401 });
  }
  if (session.user.isGuest) {
    return Response.json({ error: "デモでは変更できません" }, { status: 403 });
  }

  const result = await prisma.category.deleteMany({
    where: { id, userId: session.user.id },
  });
  if (result.count === 0) {
    return Response.json({ error: "タグが見つかりません" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
