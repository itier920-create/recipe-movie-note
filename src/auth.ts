import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/server/db";
import Credentials from "next-auth/providers/credentials";
import { DEMO_USER_ID } from "@/lib/demo";

// Auth.js の設定。ここで作った auth・signIn などをアプリ全体で使う
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma), // Google でログインした人の User と Account を DB に保存する
  providers: [
    Google,
    Credentials({
      id: "guest",
      name: "ゲスト",
      credentials: {},
      authorize: async () => {
        // 0.期限が過ぎたお試しユーザーを消す（前の仕組みで作ったゲストが残っているため）
        await prisma.user.deleteMany({
          where: {
            isGuest: true,
            guestExpiresAt: { lt: new Date() },
          },
        });

        // 1.seed で作ったデモユーザーを探して返す（見つからなければ null でログイン失敗）
        return prisma.user.findUnique({ where: { id: DEMO_USER_ID } });
      },
    }),
  ],
  session: { strategy: "jwt" }, // ゲストログイン(Credentials)はJWT方式でしか使えないため
  callbacks: {
    async signIn() {
      const session = await auth();
      if (session) {
        return false;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.isGuest = user.isGuest;
        // お試しユーザーなら、期限を数字（ミリ秒）で札に入れておく
        if (user.guestExpiresAt) {
          token.guestExpiresAt = user.guestExpiresAt.getTime();
        }
      }
      // お試しの期限を過ぎていたら null を返してログアウトさせる（DB の User はもう消えているかもしれないため）
      if (token.guestExpiresAt && Date.now() > token.guestExpiresAt) {
        return null;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
        session.user.isGuest = token.isGuest;
      }
      return session;
    },
  },
});
