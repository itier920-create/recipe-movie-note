import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/recipes/route";

// ログインの確認と DB への保存を、偽物の関数に置き換える（本物の Google と MySQL を使わずに試すため）
const { auth, create } = vi.hoisted(() => ({ auth: vi.fn(), create: vi.fn() }));
vi.mock("@/auth", () => ({ auth }));
vi.mock("@/server/db", () => ({ prisma: { recipe: { create } } }));

// 前のテストの設定や記録が残らないように、毎回まっさらに戻す
beforeEach(() => {
  vi.resetAllMocks();
});

// 画面から送られてくるのと同じ形のリクエストを作る
function createRequest(body: unknown) {
  return new Request("http://localhost/api/recipes", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

const validRecipe = {
  title: "肉じゃが",
  servings: 2,
  ingredients: [{ name: "しょうゆ", amountText: "大さじ2" }],
  steps: [{ text: "煮る" }],
};

test("ログインしていないと 401 を返し、保存しない", async () => {
  auth.mockResolvedValue(null);

  const res = await POST(createRequest(validRecipe));

  expect(res.status).toBe(401);
  expect(create).not.toHaveBeenCalled();
});

test("タイトルが空だと 400 を返し、保存しない", async () => {
  auth.mockResolvedValue({ user: { id: "user-1" } });

  const res = await POST(createRequest({ ...validRecipe, title: "" }));

  expect(res.status).toBe(400);
  expect(create).not.toHaveBeenCalled();
});

test("正しいデータだと 201 を返し、1回だけ保存する", async () => {
  auth.mockResolvedValue({ user: { id: "user-1" } });
  create.mockResolvedValue({ id: "recipe-1" });

  const res = await POST(createRequest(validRecipe));

  expect(res.status).toBe(201);
  expect(create).toHaveBeenCalledOnce();
});
