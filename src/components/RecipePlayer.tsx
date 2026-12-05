"use client";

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
  return (
    <>
      {videoId && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={title}
          allowFullScreen
          className="aspect-video w-full"
        />
      )}
      {children}
      <h2>手順</h2>
      <ol>
        {steps.map((step) => (
          <li key={step.id}>
            {step.startSeconds !== null && (
              <span>{formatTime(step.startSeconds)}</span>
            )}
            {step.text}
          </li>
        ))}
      </ol>
    </>
  );
}
