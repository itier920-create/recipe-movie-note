import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 本番用の Docker イメージを小さくするため、動かすのに必要なファイルだけを .next/standalone にまとめる
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // メモリ1GBのサーバーでは、ビルド中の型チェックでメモリが足りなくなるため、ここでは行わない。
  // 代わりに、GitHub Actions の npm run typecheck に通ったときだけデプロイする
  typescript: { ignoreBuildErrors: true },
  images: {
    // YouTube のサムネイル画像だけを <Image> で表示できるように許可する
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
