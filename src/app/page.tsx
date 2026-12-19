import { Suspense } from "react";
import Image from "next/image";
import {
  Play,
  ShoppingCart,
  BookOpen,
  ChefHat,
  type LucideIcon,
} from "lucide-react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth, signIn } from "@/auth";

// トップページで紹介する機能（アイコンと、2行に分けた説明）
const FEATURES: { icon: LucideIcon; lines: [string, string] }[] = [
  { icon: Play, lines: ["動画から", "レシピ保存"] },
  { icon: ShoppingCart, lines: ["材料を", "リスト化"] },
  { icon: BookOpen, lines: ["いつでも", "見返せる"] },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 overflow-hidden rounded-b-3xl [--home-bg:#faf1e6] bg-[var(--home-bg)] lg:max-w-none lg:flex-1 lg:justify-between lg:rounded-none dark:[--home-bg:var(--background)]">
      <div className="relative flex flex-col items-center gap-3 bg-[radial-gradient(ellipse_at_10%_0%,#e77929,transparent_65%),linear-gradient(145deg,#d35014,#a63609)] px-4 pt-16 pb-12 text-center text-white">
        <ChefHat
          aria-hidden="true"
          className="pointer-events-none absolute top-8 left-[5%] size-12 -rotate-[17deg] text-orange-100 opacity-45 sm:size-16"
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-[3%] size-12 rotate-[18deg] fill-none stroke-orange-100 stroke-[1.3] opacity-45 sm:size-16"
          viewBox="0 0 24 24"
        >
          <ellipse cx="9" cy="12" rx="8" ry="3.5" />
          <path d="M1 12c0 5 3.5 7 8 7s8-2 8-7l5-5a1.3 1.3 0 0 0-2-1.5l-4.5 4" />
        </svg>
        <Image
          src="/icon-512x512.png"
          alt=""
          width={112}
          height={112}
          loading="eager"
          className="rounded-3xl ring-2 ring-white/70"
        />
        <h1 className="text-3xl font-bold">レシピムービー帳</h1>
        <p className="text-sm font-semibold leading-relaxed">
          お気に入りの料理動画を、
          <br />
          あなただけのレシピ帳に。
        </p>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full fill-[var(--home-bg)]"
          viewBox="0 0 430 40"
          preserveAspectRatio="none"
        >
          <path d="M0 24C75 12 110 53 210 33S349-8 430 10V40H0Z" />
        </svg>
      </div>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <div className="contents lg:mx-auto lg:grid lg:w-full lg:max-w-4xl lg:grid-cols-2 lg:items-start lg:gap-4">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <Card className="mx-4 rounded-2xl shadow-sm">
            <CardHeader className="text-center">
              <CardTitle className="font-semibold">
                動画を見ながら、料理しよう！
              </CardTitle>
              <CardDescription>
                YouTubeの料理動画をレシピとして保存し、材料を買い物リストにまとめられます。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense>
                <LoginButtons />
              </Suspense>
            </CardContent>
          </Card>
          <ul className="mx-4 grid grid-cols-3 gap-2 text-center text-sm font-semibold">
            {FEATURES.map(({ icon: Icon, lines }) => (
              <li key={lines[0]}>
                <span className="mx-auto mb-2 grid size-14 place-items-center rounded-full bg-orange-200 text-orange-700">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                {lines[0]}
                <br />
                {lines[1]}
              </li>
            ))}
          </ul>
        </div>
        <section
          className="mx-4 space-y-3"
          aria-labelledby="recipe-preview-title"
        >
          <h2
            id="recipe-preview-title"
            className="text-center text-lg font-semibold"
          >
            保存したレシピの見本
          </h2>
          <Card className="rounded-2xl pt-0 shadow-sm">
            <div className="relative">
              <Image
                src="/recipe-preview-teriyaki.jpg"
                alt="皿に盛り付けた鶏の照り焼き"
                width={800}
                height={450}
                sizes="(max-width: 448px) calc(100vw - 32px), 416px"
                className="h-auto w-full"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-black/70 text-white"
              >
                <Play className="size-5 fill-current" />
              </span>
              <span className="absolute right-2 bottom-2 rounded-md bg-black/75 px-2 py-1 text-xs text-white">
                動画の見本
              </span>
            </div>
            <CardHeader className="flex items-center justify-between gap-2">
              <CardTitle>鶏の照り焼き</CardTitle>
              <span className="shrink-0 rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-800">
                2人分
              </span>
            </CardHeader>
            <CardContent>
              <h3 className="mb-2 border-l-4 border-orange-600 pl-2 font-semibold">
                材料
              </h3>
              <dl className="space-y-2 text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-2">
                <div>
                  <dt>鶏もも肉</dt>
                  <dd>1枚</dd>
                </div>
                <div>
                  <dt>しょうゆ・みりん</dt>
                  <dd>各大さじ2</dd>
                </div>
                <div>
                  <dt>砂糖</dt>
                  <dd>大さじ1</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </section>
      </div>
      <Link
        href="/privacy"
        className="text-center text-sm text-muted-foreground underline"
      >
        プライバシーポリシー
      </Link>
      <svg
        aria-hidden="true"
        className="block h-10 w-full"
        viewBox="0 0 430 40"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="home-bottom-wave"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#f19746" />
            <stop offset="100%" stopColor="#e75f18" />
          </linearGradient>
        </defs>
        <path
          d="M0 8 C75 13 140 39 215 35 S355 9 430 3 V40 H0 Z"
          fill="url(#home-bottom-wave)"
        />
      </svg>
    </main>
  );
}

// ログイン済みの人を /recipes へ移動させる（Cookie を読むので <Suspense> の中に置く）
async function RedirectIfLoggedIn() {
  await io();
  const session = await auth();

  if (session?.user) {
    redirect("/recipes");
  }
  return null;
}

// ログインしていない人にだけログインボタンを表示する（Cookie を読むので <Suspense> の中に置く）
async function LoginButtons() {
  await io();
  const session = await auth();

  if (session?.user) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <form
        action={async () => {
          "use server";
          await signIn("google");
        }}
      >
        <Button className="w-full rounded-full" size="lg">
          Google でログイン
        </Button>
      </form>
      <form
        action={async () => {
          "use server";
          await signIn("guest");
        }}
      >
        <Button className="w-full rounded-full" size="lg" variant="outline">
          お試しで使う
        </Button>
      </form>
    </div>
  );
}
