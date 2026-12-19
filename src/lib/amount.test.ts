import { expect, test } from "vitest";
import { parseAmountText, scaleAmountText } from "@/lib/amount";

test("単位が前にある「大さじ1」を数と単位に分ける", () => {
  expect(parseAmountText("大さじ1")).toEqual({ quantity: 1, unit: "大さじ" });
});

test("単位が後ろにある「300g」を数と単位に分ける", () => {
  expect(parseAmountText("300g")).toEqual({ quantity: 300, unit: "g" });
});

test("帯分数「1と1/2個」を1.5にする", () => {
  expect(parseAmountText("1と1/2個")).toEqual({ quantity: 1.5, unit: "個" });
});

test("数字が無い「少々」は null にする", () => {
  expect(parseAmountText("少々")).toEqual({ quantity: null, unit: null });
});

test("数字が真ん中にある「塩分濃度1%の量」は取り出さない", () => {
  expect(parseAmountText("塩分濃度1%の量")).toEqual({
    quantity: null,
    unit: null,
  });
});

test("全角の「大さじ１」も2倍にすると「大さじ2」になる", () => {
  expect(scaleAmountText("大さじ１", 2)).toBe("大さじ2");
});
