import { Suspense } from "react";

import { TabBar } from "@/components/TabBar";

// ログイン後の画面(レシピ・買い物リスト)に共通の外枠。下にタブを出す
export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex-1 pb-16">{children}</div>
      <Suspense>
        <TabBar />
      </Suspense>
    </>
  );
}
