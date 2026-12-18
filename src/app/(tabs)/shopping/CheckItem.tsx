"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Props = {
  ids: string[];
  isChecked: boolean;
};

// 押したらチェック状態を保存して、一覧を取り直す
export function CheckItem({ ids, isChecked }: Props) {
  const router = useRouter();

  async function handleChange() {
    const res = await fetch("/api/shopping-items", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, isChecked: !isChecked }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "保存できませんでした");
      return;
    }
    router.refresh();
  }

  return (
    <input
      type="checkbox"
      checked={isChecked}
      onChange={handleChange}
      className="size-6 shrink-0 cursor-pointer scroll-my-24 accent-orange-600"
    />
  );
}
