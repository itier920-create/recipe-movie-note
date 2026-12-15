"use client";
import { useRef } from "react";
import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/time";

type Step = {
  id: string;
  text: string;
  startSeconds: number | null;
};

// 動画と手順をまとめた部品。手順の時間を押して動画を動かすため、ブラウザで動かす
export function RecipePlayer({
  videoId,
  title,
  steps,
  summary,
  children,
}: {
  videoId: string | null;
  title: string;
  steps: Step[];
  summary: React.ReactNode;
  children: React.ReactNode;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // 埋め込んだ Youtube に命令を送り、指定した秒数から再生する
  function seekTo(seconds: number) {
    const player = iframeRef.current?.contentWindow;
    if (!player) {
      return;
    }
    const origin = "https://www.youtube-nocookie.com";
    player.postMessage(
      JSON.stringify({
        event: "command",
        func: "seekTo",
        args: [seconds, true],
      }),
      origin,
    );
    player.postMessage(
      JSON.stringify({ event: "command", func: "playVideo", args: [] }),
      origin,
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-3 pt-3 pb-6 sm:px-4 lg:grid lg:max-w-7xl lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-6 lg:px-8 lg:pt-5">
      {/* スマホは動画だけ、PCは概要を含む左列を固定する */}
      <div className="contents lg:sticky lg:top-4 lg:flex lg:max-h-[calc(100dvh-6rem)] lg:flex-col lg:rounded-2xl lg:bg-card lg:p-4 lg:shadow-sm">
        {videoId && (
          <iframe
            ref={iframeRef}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1`}
            title={title}
            allowFullScreen
            className="sticky top-0 z-10 block aspect-video max-h-[45dvh] w-full rounded-t-2xl bg-black lg:static lg:shrink-0 lg:rounded-xl"
          />
        )}
        <div
          className={`bg-card shadow-sm lg:min-h-0 lg:overflow-y-auto lg:shadow-none ${videoId ? "rounded-b-2xl" : "rounded-2xl"}`}
        >
          {summary}
        </div>
      </div>
      <div className="mt-4 min-w-0 space-y-4 lg:mt-0 lg:space-y-6">
        {children}
        <section className="rounded-2xl bg-card p-4 shadow-sm lg:p-5">
          <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
            手順
          </h2>
          <ol className="mt-2 divide-y">
            {steps.map(({ id, text, startSeconds }, index) => (
              <li key={id} className="flex items-start gap-2 py-3">
                <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-orange-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                {videoId && startSeconds !== null && (
                  <Button
                    variant="outline"
                    aria-label={`手順${index + 1}を${formatTime(startSeconds)}から再生`}
                    className="h-10 rounded-full border-orange-500 px-2 font-mono text-orange-600 dark:text-orange-300"
                    onClick={() => seekTo(startSeconds)}
                  >
                    <Play aria-hidden />
                    {formatTime(startSeconds)}
                  </Button>
                )}
                <span className="min-w-0 pt-1.5 leading-relaxed wrap-anywhere">
                  {text}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
