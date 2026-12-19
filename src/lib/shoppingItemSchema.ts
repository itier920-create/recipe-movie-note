import { z } from "zod";

// 買い物リストの API に送られてくるデータの決まり

// 材料1つ分（文字数の上限は DB の ShoppingItem と同じ）
const shoppingItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "材料名が空のものがあります")
    .max(50, "材料名は50文字以内にしてください"),
  // 「少々」のように数や単位がない材料は、null で送られてくる
  quantity: z.number().min(0, "数は0以上にしてください").nullable(),
  unit: z.string().trim().max(20, "単位は20文字以内にしてください").nullable(),
  amountText: z.string().trim().max(50, "分量は50文字以内にしてください"),
});

// 買い物リストに追加するとき（POST）
export const createShoppingItemsSchema = z.object({
  recipeId: z.string().min(1, "レシピを指定してください"),
  items: z
    .array(shoppingItemSchema)
    .min(1, "材料を1つ以上選んでください")
    .max(100, "材料は100個以内にしてください"),
});

// 買い物リストのチェックを切り替えるとき（PATCH）
export const updateShoppingItemsSchema = z.object({
  ids: z.array(z.string()).min(1, "変更する材料を選んでください"),
  isChecked: z.boolean("チェックの状態が正しくありません"),
});
