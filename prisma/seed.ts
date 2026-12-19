// デモ用アカウントと見本レシピを DB に入れるスクリプト
// 実行：npx prisma db seed（何回実行しても同じ状態になる）
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { DEMO_USER_ID } from "../src/lib/demo";

type DemoRecipe = {
  title: string;
  videoId: string;
  servings: number;
  tags: string[];
  ingredients: {
    name: string;
    amountText: string;
    quantity: number | null;
    unit: string | null;
    isSeasoning: boolean;
  }[];
  steps: { text: string; startSeconds: number | null }[];
};

// 材料1つを短く書くための関数
const ing = (
  name: string,
  amountText: string,
  quantity: number | null,
  unit: string | null,
  isSeasoning = false,
) => ({ name, amountText, quantity, unit, isSeasoning });

// 見本レシピ（動画：料理研究家リュウジのバズレシピ。手順は動画の要約にする）
const recipes: DemoRecipe[] = [
  {
    title: "ネギのアヒージョ",
    videoId: "OL3w7oTVTfs",
    servings: 2,
    tags: ["おつまみ", "鶏肉"],
    ingredients: [
      ing("長ねぎ", "2本（240〜300g）", 2, "本"),
      ing("鶏もも肉", "160g", 160, "g"),
      ing("にんにく", "20〜25g", 22.5, "g"),
      ing("鷹の爪", "2〜3本", 2.5, "本", true),
      ing("オリーブオイル", "鍋底1cmの量", null, null, true),
      ing("昆布だし", "小さじ1", 1, "小さじ", true),
      ing("塩", "2つまみ", 2, "つまみ", true),
      ing("ご飯（シメ）", "1人前", 1, "人前"),
      ing("卵（シメ）", "1個", 1, "個"),
      ing("黒胡椒", "適量", null, null, true),
    ],
    steps: [
      {
        text: "長ねぎを切り、鶏もも肉は一口大に切って塩をふる",
        startSeconds: 382,
      },
      {
        text: "スキレットにオリーブオイル・にんにく・鷹の爪を入れて火にかける",
        startSeconds: 513,
      },
      {
        text: "鶏肉・長ねぎ・昆布だしを入れて火が通るまで煮る",
        startSeconds: 882,
      },
      { text: "塩で味を整えて完成", startSeconds: null },
      {
        text: "残ったオイルにご飯と卵を入れ、黒胡椒をふってシメにする",
        startSeconds: 1765,
      },
    ],
  },
  {
    title: "台湾まぜそば",
    videoId: "2kNybX1uMvc",
    servings: 2,
    tags: ["麺"],
    ingredients: [
      ing("中華麺（太麺）", "2玉", 2, "玉"),
      ing("豚ひき肉", "200g", 200, "g"),
      ing("にら", "50g", 50, "g"),
      ing("にんにく", "4片", 4, "片"),
      ing("卵黄", "2個", 2, "個"),
      ing("鷹の爪", "2本", 2, "本", true),
      ing("豆板醤", "小さじ2", 2, "小さじ", true),
      ing("醤油", "小さじ6", 6, "小さじ", true),
      ing("酒", "小さじ2", 2, "小さじ", true),
      ing("砂糖", "小さじ2強", 2.3, "小さじ", true),
      ing("オイスターソース", "小さじ4", 4, "小さじ", true),
      ing("米油", "大さじ2", 2, "大さじ", true),
      ing("鰹節", "6g", 6, "g", true),
      ing("小ねぎ・刻み海苔", "適量", null, null),
    ],
    steps: [
      { text: "鰹節を電子レンジで乾かし、もんで粉にする", startSeconds: null },
      {
        text: "ひき肉を炒め、にんにく・鷹の爪・豆板醤・醤油・酒・砂糖で味付けする",
        startSeconds: 490,
      },
      {
        text: "丼にタレ（醤油・オイスターソース・砂糖・米油など）を入れて温める",
        startSeconds: 653,
      },
      { text: "麺を茹でて水を切り、タレとよく混ぜる", startSeconds: 873 },
      {
        text: "ひき肉・にら・小ねぎ・海苔・鰹粉・卵黄をのせて完成",
        startSeconds: 956,
      },
    ],
  },
  {
    title: "ジャンバラヤ",
    videoId: "b0esP4CU-uI",
    servings: 2,
    tags: ["ご飯もの", "鶏肉"],
    ingredients: [
      ing("鶏もも肉", "350g", 350, "g"),
      ing("米", "1.5合（225g）", 225, "g"),
      ing("玉ねぎ", "120g", 120, "g"),
      ing("ピーマン", "70g", 70, "g"),
      ing("ソーセージ", "3〜4本", 3.5, "本"),
      ing("にんにく", "15g", 15, "g"),
      ing("水", "480cc", 480, "cc"),
      ing("ケチャップ", "大さじ3と1/2", 3.5, "大さじ", true),
      ing("チリパウダー", "小さじ1と1/2", 1.5, "小さじ", true),
      ing("オリーブオイル", "大さじ1と1/2", 1.5, "大さじ", true),
      ing("鶏がらスープの素", "小さじ1", 1, "小さじ", true),
      ing("塩", "4つまみ", 4, "つまみ", true),
      ing("黒胡椒", "適量", null, null, true),
    ],
    steps: [
      {
        text: "鶏もも肉に塩・チリパウダー・黒胡椒をすり込む",
        startSeconds: 184,
      },
      { text: "フライパンで鶏肉を焼き、いったん取り出す", startSeconds: 656 },
      {
        text: "同じフライパンで、にんにく・玉ねぎ・ピーマン・ソーセージを炒める",
        startSeconds: 794,
      },
      { text: "ケチャップ・米・チリパウダーを加えて炒める", startSeconds: 967 },
      {
        text: "水・鶏がらスープの素・鶏肉を入れ、ふたをして中火で18分煮る",
        startSeconds: 1072,
      },
      { text: "塩・黒胡椒で味を整えて完成", startSeconds: 1261 },
    ],
  },
];

// 買い物リストに入れるレシピ（鶏もも肉・にんにくが両方にあるので、合計されるところを見せられる）
const SHOPPING_TITLES = ["ネギのアヒージョ", "ジャンバラヤ"];
// 買い物リストで、チェック済み（もう買った）にしておく材料
const CHECKED_NAMES = ["米", "ソーセージ"];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL が設定されていません");
  const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

  try {
    // 1. デモユーザーを作る（もうあれば何もしない）
    await prisma.user.upsert({
      where: { id: DEMO_USER_ID },
      update: {},
      create: { id: DEMO_USER_ID, name: "デモ", isGuest: true },
    });

    // 2. 前の仕組みで作ったお試しユーザーを消す（データも Cascade で一緒に消える）
    const oldGuests = await prisma.user.deleteMany({
      where: { isGuest: true, id: { not: DEMO_USER_ID } },
    });
    console.log(`古いお試しユーザーを ${oldGuests.count} 人消しました`);

    // 3. 前回の見本レシピ・買い物リスト・タグを消してから入れ直す（材料・手順は Cascade で一緒に消える）
    await prisma.shoppingItem.deleteMany({ where: { userId: DEMO_USER_ID } });
    await prisma.recipe.deleteMany({ where: { userId: DEMO_USER_ID } });
    await prisma.category.deleteMany({ where: { userId: DEMO_USER_ID } });

    for (const r of recipes) {
      const recipe = await prisma.recipe.create({
        data: {
          // id を毎回同じにする（自動で付けると、デプロイのたびに URL が変わり、開いていたページが 404 になるため）
          id: `demo-${r.videoId}`,
          userId: DEMO_USER_ID,
          title: r.title,
          videoId: r.videoId,
          servings: r.servings,
          ingredients: {
            create: r.ingredients.map((ing, i) => ({ ...ing, sortOrder: i })),
          },
          steps: {
            create: r.steps.map((step, i) => ({ ...step, sortOrder: i })),
          },
          // 同じ名前のタグがもうあればそれを使い、なければ作る（「鶏肉」は2つのレシピで使うため）
          categories: {
            connectOrCreate: r.tags.map((name) => ({
              where: { userId_name: { userId: DEMO_USER_ID, name } },
              create: { userId: DEMO_USER_ID, name },
            })),
          },
        },
      });

      // 4. 選んだレシピの材料（調味料以外）を買い物リストに入れる
      if (!SHOPPING_TITLES.includes(r.title)) continue;
      await prisma.shoppingItem.createMany({
        data: r.ingredients
          .filter((ing) => !ing.isSeasoning && ing.quantity !== null)
          .map((ing) => ({
            userId: DEMO_USER_ID,
            recipeId: recipe.id,
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
            amountText: ing.amountText,
            isChecked: CHECKED_NAMES.includes(ing.name),
          })),
      });
    }
    console.log(`デモ用のレシピを ${recipes.length} 件入れました`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
