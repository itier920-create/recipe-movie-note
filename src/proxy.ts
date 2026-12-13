import { NextResponse } from "next/server";
import { auth } from "@/auth";

// ログイン後の画面を開く前に、ログインしているかを確かめる。していなければトップページへ移動させる
export default auth((req) => {
  if (!req.auth) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }
});

// proxyを動かす URL (レシピと買い物リストの画面だけ)
export const config = { matcher: ["/recipes/:path*", "/shopping/:path*"] };
