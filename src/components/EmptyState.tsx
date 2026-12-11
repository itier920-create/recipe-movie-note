import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  description?: string;
};

// 一覧が空のときに出す案内(オレンジの丸の中にアイコン＋1~2行の文)
export function EmptyState({ icon: Icon, title, description }: Props) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-orange-100">
        <Icon className="size-8 text-orange-700" />
      </div>
      <p className="mt-4 text-sm font-medium">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
