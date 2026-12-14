"use client";

import { BookOpen, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/recipes", label: "レシピ", icon: BookOpen },
  { href: "/shopping", label: "買い物リスト", icon: ShoppingCart },
];

// 画面の下に固定するタブ。今いる画面のタブだけ色を変える
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background"
    >
      <div className="mx-auto flex h-16 max-w-6xl">
        {tabs.map((tab) => {
          const isActive = pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${isActive ? "text-orange-700 dark:text-orange-300" : "text-muted-foreground"}`}
            >
              <span
                className={`grid h-8 w-16 place-items-center rounded-full ${isActive ? "bg-orange-100 text-orange-800" : ""}`}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
