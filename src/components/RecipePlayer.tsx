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
  children,
}: {
  videoId: string | null;
  title: string;
  steps: Step[];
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
    <>
      {videoId && (
        <iframe
          ref={iframeRef}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1`}
          title={title}
          allowFullScreen
          className="sticky top-0 z-10 aspect-video w-full"
        />
      )}
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-4">
        {children}
        <h2 className="border-l-4 border-orange-600 pl-2 text-lg font-bold">
          手順
        </h2>
        <ol>
          {steps.map((step, index) => (
            <li key={step.id} className="flex items-start gap-2 py-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
                {index + 1}
              </span>
              {step.startSeconds !== null && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 rounded-full border-orange-600 font-mono text-orange-600"
                  onClick={() => seekTo(step.startSeconds!)}
                >
                  <Play />
                  {formatTime(step.startSeconds)}
                </Button>
              )}
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
