export function parseTime(input: string): number | null {
  const value = input.normalize("NFKC").trim();
  const clock = /^([0-9]+):([0-5][0-9])$/.exec(value);
  if (!clock && !/^[0-9]+$/.test(value)) return null;

  // 数字だけなら末尾2桁を秒、残りを分として扱う。
  const minutes = Number(clock ? clock[1] : value.slice(0, -2));
  const seconds = Number(clock ? clock[2] : value.slice(-2));
  if (seconds >= 60) return null;

  const total = minutes * 60 + seconds;
  // startSeconds は MySQL の符号付き INT。
  return total <= 2_147_483_647 ? total : null;
}

export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
