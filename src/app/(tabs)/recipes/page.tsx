import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, SearchX, Tag, Utensils } from "lucide-react";

import { auth } from "@/auth";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { prisma } from "@/server/db";
import { SearchForm } from "./SearchForm";
import { TagFilter } from "./TagFilter";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    sort?: string;
    tag?: string | string[];
    showTags?: string;
  }>;
}) {
  return (
    <main className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b bg-background px-4 py-2">
        <Suspense>
          <SearchForm />
        </Suspense>
        <Suspense>
          <TagFilterLoader />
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

// ログイン中の人のタグを名前順に取り、絞り込みの部品に渡す(Cookieを読むので<Suspense>の中に書く)
async function TagFilterLoader() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const categories = await prisma.category.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  return <TagFilter categories={categories} />;
}

// ログイン中の人のレシピを新しい順（sort=old なら古い順）に並べる。検索欄に文字があれば(keyword)、名前か材料に含むものだけに絞る(Cookieを読むので<Suspense>の中に書く)
async function RecipeList({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    sort?: string;
    tag?: string | string[];
    showTags?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const { q, sort, tag, showTags } = await searchParams;
  const keyword = typeof q === "string" ? q.trim() : undefined;
  const tagIds =
    typeof tag === "string" ? tag.split(",").filter((id) => id) : [];
  const isTagsVisible = showTags === "1";
  const recipes = await prisma.recipe.findMany({
    where: {
      userId: session.user.id,
      categories:
        tagIds.length > 0 ? { some: { id: { in: tagIds } } } : undefined,
      OR: keyword
        ? [
            { title: { contains: keyword } },
            { ingredients: { some: { name: { contains: keyword } } } },
          ]
        : undefined,
    },
    orderBy: { createdAt: sort === "old" ? "asc" : "desc" },
    include: {
      categories: {
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });

  const isFiltering = Boolean(keyword) || tagIds.length > 0;
  if (recipes.length === 0) {
    return isFiltering ? (
      <EmptyState
        icon={SearchX}
        title={
          keyword
            ? `「${keyword}」を含むレシピは見つかりませんでした`
            : "選んだタグのレシピは見つかりませんでした"
        }
        description="別のタグで探すか、絞り込みを外してください"
      />
    ) : (
      <EmptyState
        icon={Utensils}
        title="レシピがまだありません"
        description="右下の＋ボタンからレシピを追加できます"
      />
    );
  }

  return (
    <>
      {isFiltering && (
        <p className="px-4 pt-3 text-sm text-muted-foreground">
          {recipes.length}件
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 p-4 pb-24">
        {recipes.map((recipe, index) => (
          <li key={recipe.id} className="overflow-hidden rounded-lg border">
            <Link href={`/recipes/${recipe.id}`}>
              <div className="relative aspect-video bg-muted">
                {recipe.videoId && (
                  <Image
                    src={`https://i.ytimg.com/vi/${recipe.videoId}/hqdefault.jpg`}
                    alt=""
                    fill
                    sizes="50vw"
                    // スマホで最初に見える枚数。列の数を変えたら見直す
                    loading={index < 4 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="space-y-1 p-2">
                <p className="text-sm font-medium">{recipe.title}</p>
                {isTagsVisible && (
                  <div className="flex flex-wrap items-center gap-1">
                    <Tag className="size-3 shrink-0 text-muted-foreground" />
                    {recipe.categories.length === 0 ? (
                      <span className="text-xs text-gray-400">なし</span>
                    ) : (
                      recipe.categories.map((category) => (
                        <span
                          key={category.id}
                          className="rounded-md border px-1.5 py-0.5 text-xs"
                        >
                          {category.name}
                        </span>
                      ))
                    )}
                  </div>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
