import { Suspense } from "react";
import { ShoppingCart } from "lucide-react";

import { auth } from "@/auth";
import { EmptyState } from "@/components/EmptyState";
import { prisma } from "@/server/db";
import type { ShoppingItem } from "@/generated/prisma/client";
import { formatQuantityWithUnit } from "@/lib/amount";
import { CheckItem } from "./CheckItem";
import { DeleteCheckedButton } from "./DeleteCheckedButton";

export default function Page() {
  return (
    <main>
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
    <div className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-2">
        <h1 className="text-lg font-bold">買い物リスト</h1>
        <DeleteCheckedButton hasChecked={hasChecked} />
      </div>

      {groups.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="買い物リストは空です" />
      ) : (
        <>
          <div className="px-4 pt-4">
            <p className="w-fit rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
              残り {remainingCount}品
            </p>
          </div>
          <ul className="px-4 pb-4">
            {groups.map((group) => (
              <li key={group.key} className="border-b border-dotted">
                <label
                  className={`flex items-center gap-3 py-2 ${group.isChecked ? "text-gray-400 line-through" : ""}`}
                >
                  <CheckItem ids={group.ids} isChecked={group.isChecked} />
                  <span className="flex-1">{group.name}</span>
                  <span>
                    {group.quantity === null
                      ? group.amountText
                      : formatQuantityWithUnit(group.quantity, group.unit)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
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
