import { Menu } from "lucide-react";
import { io } from "next/cache";

import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LogoutButton } from "@/components/LogoutButton";

// ログイン後の画面の上に出すヘッダー。3本線を押すと左からメニューが出る
export async function AppHeader() {
  await io();
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return (
    <>
      <header className="flex items-center gap-2 px-2 py-2">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="メニューを開く">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>{session.user.name}さん</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-3 px-4">
              {session.user.isGuest && (
                <p className="text-sm text-muted-foreground">
                  デモ版です。見本レシピを見るだけで、保存はできません。
                </p>
              )}
              <LogoutButton />
            </div>
          </SheetContent>
        </Sheet>
        <span className="font-medium">レシピムービー帳</span>
      </header>
      {session.user.isGuest && (
        <p className="bg-orange-100 px-4 py-1.5 text-center text-sm text-orange-900 dark:bg-orange-950 dark:text-orange-100">
          デモ版のため、保存・削除はできません
        </p>
      )}
    </>
  );
}
