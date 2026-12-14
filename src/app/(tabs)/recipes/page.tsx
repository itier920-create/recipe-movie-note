import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, Plus, SearchX, Tag, Utensils } from "lucide-react";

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
    <main className="min-h-[calc(100dvh-7rem)] bg-[var(--list-bg)] [--list-bg:#faf1e6] dark:[--list-bg:var(--background)]">
      <div className="relative bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] text-white">
        <h1 className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-4 pb-8 text-xl font-bold lg:px-8 lg:text-2xl">
          <BookOpen aria-hidden className="size-6 lg:size-8" />
          レシピ一覧
        </h1>
        <svg
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-px h-5 w-full fill-[var(--list-bg)]"
          viewBox="0 0 430 40"
          preserveAspectRatio="none"
        >
          <path d="M0 24C75 12 110 53 210 33S349-8 430 10V40H0Z" />
        </svg>
      </div>
      <div className="mx-auto max-w-6xl px-4 lg:px-8">
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-[var(--list-bg)] py-3 lg:gap-4 lg:py-5">
          <Suspense>
            <SearchForm />
          </Suspense>
          <Suspense>
            <TagFilterLoader />
          </Suspense>
          <Button
            asChild
            className="hidden h-11 rounded-full bg-orange-700 px-6 text-white hover:bg-orange-800 lg:inline-flex"
          >
            <Link href="/recipes/new">
              <Plus aria-hidden />
              レシピを追加
            </Link>
          </Button>
        </div>
        <Suspense>
          <RecipeList searchParams={searchParams} />
        </Suspense>
      </div>
      <Button
        asChild
        className="fixed right-4 bottom-20 z-20 size-14 rounded-full bg-orange-600 text-white shadow-lg hover:bg-orange-700 lg:hidden"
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
        description="＋ボタンからレシピを追加できます"
      />
    );
  }

  return (
    <>
      {isFiltering && (
        <p className="pb-3 text-sm text-muted-foreground">{recipes.length}件</p>
      )}
      <ul className="grid grid-cols-2 gap-3 pb-24 lg:grid-cols-3 lg:gap-6 lg:pb-8">
        {recipes.map((recipe, index) => (
          <li
            key={recipe.id}
            className="min-w-0 overflow-hidden rounded-2xl bg-card shadow-sm transition-shadow hover:shadow-md"
          >
            <Link
              className="block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-700"
              href={`/recipes/${recipe.id}`}
            >
              <div className="relative aspect-video bg-muted">
                {recipe.videoId && (
                  <Image
                    src={`https://i.ytimg.com/vi/${recipe.videoId}/hqdefault.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 1152px) 347px, (min-width: 1024px) 33vw, 50vw"
                    // スマホの先頭2行はすぐに読み込む
                    loading={index < 4 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="space-y-2 px-2 py-3 lg:p-4">
                <p className="text-center text-sm font-semibold wrap-anywhere lg:text-lg">
                  {recipe.title}
                </p>
                {isTagsVisible && (
                  <div className="flex flex-wrap items-center gap-1">
                    <Tag className="size-3 shrink-0 text-muted-foreground" />
                    {recipe.categories.length === 0 ? (
                      <span className="text-xs text-gray-400">なし</span>
                    ) : (
                      recipe.categories.map((category) => (
                        <span
                          key={category.id}
                          className="rounded-full bg-orange-100 px-2 py-0.5 text-xs wrap-anywhere text-orange-900"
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
