import { z } from "zod";
import { parseAmountText } from "@/lib/amount";
import { parseTime } from "@/lib/time";

// レシピの登録・編集で送られてくるデータの決まり

// 材料1つ分
export const ingredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "材料名を入力してください")
    .max(50, "材料名は50文字以内にしてください"),
  amountText: z
    .string()
    .trim()
    .max(50, "分量は50文字以内にしてください")
    .refine((text) => (parseAmountText(text).unit ?? "").length <= 20, {
      error: "分量は短めに入力してください",
    }),
  isSeasoning: z.boolean().optional(),
});

// 画面の材料1行分（使っていない空の行は、エラーにしない）
export const ingredientFormSchema = ingredientSchema
  .extend({
    name: z.string().trim().max(50, "材料名は50文字以内にしてください"),
  })
  .refine((row) => row.name !== "" || row.amountText === "", {
    error: "材料名を入力してください",
    path: ["name"],
  });

// 手順1つ分
export const stepSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "手順を入力してください")
    .max(1000, "手順は1000文字以内にしてください"),
  startSeconds: z.number().int().min(0).max(2_147_483_647).optional(),
});

// 画面の手順1つ分（使っていない空の行は、エラーにしない）
export const stepFormSchema = z
  .object({
    text: z.string().trim().max(1000, "手順は1000文字以内にしてください"),
    startTime: z
      .string()
      .trim()
      .refine((time) => time === "" || parseTime(time) !== null, {
        error: "1:23 または 123 のように入力してください（秒は59まで）",
      }),
  })
  .refine((row) => row.text !== "" || row.startTime === "", {
    error: "手順を入力してください",
    path: ["text"],
  });

// レシピ全体（登録と編集の両方で使う）
export const recipeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "タイトルを入力してください")
    .max(100, "タイトルは100文字以内にしてください"),
  videoId: z.string().max(20).optional(),
  servings: z
    .number()
    .min(0.5, "人数は0.5以上にしてください")
    .max(100, "人数は100以下にしてください")
    .optional(),
  ingredients: z
    .array(ingredientSchema)
    .max(100, "材料は100個以内にしてください"),
  steps: z.array(stepSchema).max(100, "手順は100個以内にしてください"),
});

// 画面のフォーム全体
export const recipeFormSchema = recipeSchema
  .pick({ title: true, servings: true })
  .extend({
    ingredients: z.array(ingredientFormSchema),
    steps: z.array(stepFormSchema),
  });
