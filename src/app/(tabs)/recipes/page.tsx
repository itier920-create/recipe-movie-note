import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { prisma } from "@/server/db";

export default function Page() {
  return (
    <main>
      <Suspense>
        <RecipeList />
      </Suspense>
      {/* 右下に浮かぶ「＋」ボタン。下部タブの上に置き、押すとレシピ登録画面へ移動する */}
      <Button
        asChild
        className="fixed right-4 bottom-20 size-14 rounded-full bg-orange-600 shadow-lg hover:bg-orange-700"
      >
        <Link href="/recipes/new" aria-label="レシピを追加">
          <Plus className="size-6" />
        </Link>
      </Button>
    </main>
  );
}

// ログイン中の人のレシピを新しい順に並べる(Cookieを読むので<Suspense>の中に書く)
async function RecipeList() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const recipes = await prisma.recipe.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <ul className="grid grid-cols-2 gap-3 p-4 pb-24">
      {recipes.map((recipe) => (
        <li key={recipe.id} className="overflow-hidden rounded-lg border">
          <Link href={`/recipes/${recipe.id}`}>
            <div className="relative aspect-video bg-muted">
              {recipe.videoId && (
                <Image
                  src={`https://i.ytimg.com/vi/${recipe.videoId}/hqdefault.jpg`}
                  alt=""
                  fill
                  sizes="50vw"
                  className="object-cover"
                />
              )}
            </div>
            <p className="p-2 text-sm font-medium">{recipe.title}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
