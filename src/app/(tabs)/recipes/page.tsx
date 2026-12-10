import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, SearchX } from "lucide-react";

import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { prisma } from "@/server/db";
import { SearchForm } from "./SearchForm";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-2">
        <Suspense>
          <SearchForm />
        </Suspense>
      </div>
      <Suspense>
        <RecipeList searchParams={searchParams} />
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

// ログイン中の人のレシピを新しい順（sort=old なら古い順）に並べる。検索欄に文字があれば(keyword)、名前か材料に含むものだけに絞る(Cookieを読むので<Suspense>の中に書く)
async function RecipeList({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const { q, sort } = await searchParams;
  const keyword = q?.trim();

  const recipes = await prisma.recipe.findMany({
    where: {
      userId: session.user.id,
      OR: keyword
        ? [
            { title: { contains: keyword } },
            { ingredients: { some: { name: { contains: keyword } } } },
          ]
        : undefined,
    },
    orderBy: { createdAt: sort === "old" ? "asc" : "desc" },
  });

  if (recipes.length === 0 && keyword) {
    return (
      <div className="flex flex-col items-center px-4 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-orange-100">
          <SearchX className="size-8 text-orange-700" />
        </div>
        <p className="mt-4 text-sm font-medium">
          「{keyword}」を含むレシピは見つかりませんでした
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          別のレシピ名や材料名で検索してみてください
        </p>
      </div>
    );
  }
  return (
    <>
      {keyword && (
        <p className="px-4 pt-3 text-sm text-muted-foreground">
          {recipes.length}件
        </p>
      )}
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
    </>
  );
}
