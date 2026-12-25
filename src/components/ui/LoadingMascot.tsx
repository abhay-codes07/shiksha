import { Mascot } from "./Mascot";

export function LoadingMascot({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center" role="status">
      <Mascot mood="think" className="animate-float" />
      <p className="font-display text-xl font-bold text-ink-soft">{label}</p>
    </div>
  );
}
