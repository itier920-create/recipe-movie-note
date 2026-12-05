"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

// ログアウトしてトップへ戻る。ページを読み込み直すので、消した cookie が確実に反映される
export function LogoutButton() {
  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={() => signOut({ redirectTo: "/" })}
    >
      ログアウト
    </Button>
  );
}
