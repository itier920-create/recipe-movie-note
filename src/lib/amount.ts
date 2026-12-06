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
  return text.replace(/\d+と\d+\/\d+|\d+\/\d+|\d+(\.\d+)?/g, (match) =>
    formatAmount(parseAmount(match) * ratio),
  );
}

// 「大さじ1」から quantity（1）と unit（大さじ）を取り出す
export function parseAmountText(text: string): {
  quantity: number | null;
  unit: string | null;
} {
  const match = text.match(/\d+と\d+\/\d+|\d+\/\d+|\d+(\.\d+)?/);
  if (match === null) {
    return { quantity: null, unit: null };
  }
  const quantity = parseAmount(match[0]);
  const unit = text.replace(match[0], "").trim();
  return { quantity, unit: unit === "" ? null : unit };
}
