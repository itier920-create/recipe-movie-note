import { Suspense } from "react";

import { TabBar } from "@/components/TabBar";
import { AppHeader } from "@/components/AppHeader";

// ログイン後の画面(レシピ・買い物リスト)に共通の外枠。上にヘッダー、下にタブを出す
export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense>
        <AppHeader />
      </Suspense>
      <div className="flex-1 pb-16">{children}</div>
      <Suspense>
        <TabBar />
      </Suspense>
    </>
  );
}
