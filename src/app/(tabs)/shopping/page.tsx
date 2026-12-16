import { Suspense } from "react";
import { ShoppingCart } from "lucide-react";

import { auth } from "@/auth";
import Link from "next/link";
import { prisma } from "@/server/db";
import type { ShoppingItem } from "@/generated/prisma/client";
import { formatQuantityWithUnit } from "@/lib/amount";
import { CheckItem } from "./CheckItem";
import { DeleteCheckedButton } from "./DeleteCheckedButton";

export default function Page() {
  return (
    <main className="min-h-[calc(100dvh-7rem)] bg-[var(--list-bg)] [--list-bg:#faf1e6] dark:[--list-bg:var(--background)]">
      <div className="relative bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] text-white">
        <h1 className="flex items-center justify-center gap-3 px-4 pt-4 pb-8 text-xl font-bold lg:text-2xl">
          <ShoppingCart aria-hidden className="size-6 lg:size-8" />
          買い物リスト
        </h1>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-5 w-full fill-[var(--list-bg)]"
          viewBox="0 0 430 40"
          preserveAspectRatio="none"
        >
          <path d="M0 24C75 12 110 53 210 33S349-8 430 10V40H0Z" />
        </svg>
      </div>
      <Suspense>
        <ShoppingList />
      </Suspense>
    </main>
  );
}

// ログイン中の人の買い物リストを追加した順に並べる(Cookieを読むので<Suspense>の中に書く)
async function ShoppingList() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const items = await prisma.shoppingItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
  });

  const groups = groupItems(items);
  const hasChecked = groups.some((group) => group.isChecked);
  const remainingCount = groups.filter((group) => !group.isChecked).length;

  return (
    <div className="mx-auto max-w-3xl px-3 pt-3 pb-6 sm:px-6 lg:pt-6">
      {groups.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-card px-4 py-12 text-center shadow-sm">
          <div className="flex size-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-950">
            <ShoppingCart
              aria-hidden
              className="size-10 text-orange-700 dark:text-orange-300"
            />
          </div>
          <p className="mt-5 text-lg font-bold">買い物リストは空です</p>
          <Link
            href="/recipes"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-orange-600 px-10 font-bold text-white hover:bg-orange-700"
          >
            レシピ一覧へ
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-card px-4 pb-3 shadow-sm sm:px-6 sm:pb-5">
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl bg-card py-3 sm:py-4">
            <p
              role="status"
              className="border-l-4 border-orange-600 pl-2 text-lg font-bold sm:text-xl"
            >
              残り {remainingCount}品
            </p>
            <DeleteCheckedButton hasChecked={hasChecked} />
          </div>
          <ul className="divide-y">
            {groups.map((group) => (
              <li key={group.key}>
                <label
                  className={`flex min-h-12 cursor-pointer items-center gap-3 py-2 sm:min-h-14 ${group.isChecked ? "text-muted-foreground line-through" : ""}`}
                >
                  <CheckItem ids={group.ids} isChecked={group.isChecked} />
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {group.name}
                  </span>
                  <span className="max-w-[42%] text-right tabular-nums wrap-anywhere">
                    {group.quantity === null
                      ? group.amountText
                      : formatQuantityWithUnit(group.quantity, group.unit)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

type GroupedItem = {
  key: string;
  name: string;
  unit: string | null;
  quantity: number | null;
  amountText: string;
  isChecked: boolean;
  ids: string[];
};

// 名前と単位が同じ材料は1行にまとめる(少々・適量は名前ごとに1行)
function groupItems(items: ShoppingItem[]): GroupedItem[] {
  const groups = new Map<string, GroupedItem>();

  for (const item of items) {
    const key =
      item.quantity === null
        ? `${item.name}|数なし`
        : `${item.name}|${item.unit ?? ""}`;
    const group = groups.get(key);

    if (!group) {
      groups.set(key, {
        key,
        name: item.name,
        unit: item.unit,
        quantity: item.quantity,
        amountText: item.amountText,
        isChecked: item.isChecked,
        ids: [item.id],
      });
    } else {
      group.isChecked = group.isChecked && item.isChecked;
      if (group.quantity !== null && item.quantity !== null) {
        group.quantity += item.quantity;
      }
      group.ids.push(item.id);
    }
  }

  return Array.from(groups.values());
}
