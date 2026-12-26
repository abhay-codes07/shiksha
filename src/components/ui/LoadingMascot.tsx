import { Mascot } from "./Mascot";

export function LoadingMascot({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-5 py-14 text-center animate-rise" role="status">
      <Mascot mood="think" size={150} />
      <p className="text-xl font-semibold text-ink-soft">{label}</p>
      <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden>
        <div className="skeleton h-4 w-full rounded-full" />
        <div className="skeleton h-4 w-2/3 rounded-full" />
      </div>
    </div>
  );
}
