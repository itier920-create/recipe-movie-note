import { Suspense } from "react";
import { auth } from "@/auth";
import { prisma } from "@/server/db";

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

  return (
    <ul className="divide-y p-4">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between py-2">
          <span>{item.name}</span>
          <span className="text-muted-foreground">{item.amountText}</span>
        </li>
      ))}
    </ul>
  );
}
