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
    <nav className="fixed inset-x-0 bottom-0 flex border-t bg-background">
      {tabs.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs ${isActive ? "text-orange-600" : "text-muted-foreground"}`}
          >
            <Icon className="size-5" aria-hidden />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
