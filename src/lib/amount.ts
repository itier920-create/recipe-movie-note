// 「1/3」のような分数を数にする
function parseFraction(text: string): number {
  const [top, bottom] = text.split("/");
  return Number(top) / Number(bottom);
}

// 「300」「1/3」「1と1/2」を数にする
export function parseAmount(text: string): number {
  if (text.includes("と")) {
    const [whole, fraction] = text.split("と");
    return Number(whole) + parseFraction(fraction);
  }
  if (text.includes("/")) {
    return parseFraction(text);
  }
  return Number(text);
}

// 数を「453」「2と1/4」のような文字にする
export function formatAmount(value: number): string {
  if (value >= 10) {
    return String(Math.round(value));
  }
  const whole = Math.floor(value);
  const rest = value - whole;

  const candidates = [
    { value: 0, text: "" },
    { value: 1 / 4, text: "1/4" },
    { value: 1 / 3, text: "1/3" },
    { value: 1 / 2, text: "1/2" },
    { value: 2 / 3, text: "2/3" },
    { value: 3 / 4, text: "3/4" },
    { value: 1, text: "" },
  ];

  let closest = candidates[0];
  for (const candidate of candidates) {
    if (Math.abs(rest - candidate.value) < Math.abs(rest - closest.value)) {
      closest = candidate;
    }
  }

  const wholeNumber = closest.value === 1 ? whole + 1 : whole;

  if (closest.text === "") {
    return String(wholeNumber);
  }
  if (wholeNumber === 0) {
    return closest.text;
  }
  return `${wholeNumber}と${closest.text}`;
}
export function scaleAmountText(text: string, ratio: number): string {
  return text
    .normalize("NFKC")
    .replace(/\d+と\d+\/\d+|\d+\/\d+|\d+(\.\d+)?/g, (match) =>
      formatAmount(parseAmount(match) * ratio),
    );
}

// 「大さじ1」から quantity（1）と unit（大さじ）を取り出す
// 数字が先頭か末尾にあるときだけ取り出す（「塩分濃度1%の量」などは取り出さない）
export function parseAmountText(text: string): {
  quantity: number | null;
  unit: string | null;
} {
  const normalized = text.normalize("NFKC").trim();
  const match = normalized.match(/\d+と\d+\/\d+|\d+\/\d+|\d+(\.\d+)?/);
  if (match === null) {
    return { quantity: null, unit: null };
  }
  const number = match[0];
  let unit: string;
  if (normalized.startsWith(number)) {
    unit = normalized.slice(number.length);
  } else if (normalized.endsWith(number)) {
    unit = normalized.slice(0, -number.length);
  } else {
    return { quantity: null, unit: null };
  }
  unit = unit.trim();
  return { quantity: parseAmount(number), unit: unit === "" ? null : unit };
}

// 数字の前に付ける単位
const PREFIX_UNITS = ["大さじ", "小さじ", "カップ"];

// 数と単位を「大さじ2」「300g」のような表示用の文字にする
export function formatQuantityWithUnit(
  quantity: number,
  unit: string | null,
): string {
  const amount = formatAmount(quantity);
  if (unit === null) {
    return amount;
  }
  if (PREFIX_UNITS.includes(unit)) {
    return `${unit}${amount}`;
  }
  return `${amount}${unit}`;
}
