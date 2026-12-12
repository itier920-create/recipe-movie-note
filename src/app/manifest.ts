import type { MetadataRoute } from "next";

// PWA の設定（ホーム画面に追加したときの名前・アイコン・色）。/manifest.webmanifest として配信される
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "レシピムービー帳",
    short_name: "レシピ帳",
    description:
      "YouTubeの料理動画をレシピとして保存し、動画を見ながら料理して、材料を買い物リストにまとめられるアプリ",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#c2410c",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
