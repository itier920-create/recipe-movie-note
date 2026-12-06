import { Suspense } from "react";

import { auth } from "@/auth";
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

  return (
    <>
      <ul className="divide-y p-4">
        {groups.map((group) => (
          <li key={group.key} className="flex items-center gap-3 py-2">
            <CheckItem ids={group.ids} isChecked={group.isChecked} />
            <span className="flex-1">{group.name}</span>
            <span className="text-muted-foreground">
              {group.quantity === null
                ? group.amountText
                : formatQuantityWithUnit(group.quantity, group.unit)}
            </span>
          </li>
        ))}
      </ul>
      <div className="px-4">
        <DeleteCheckedButton hasChecked={hasChecked} />
      </div>
    </>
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
