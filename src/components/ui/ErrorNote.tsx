import { RotateCcw } from "lucide-react";
import { Art } from "./Art";
import { Button } from "./Button";
import { Card } from "./Card";

type ErrorNoteProps = {
  message: string;
  onRetry?: () => void;
};

export function ErrorNote({ message, onRetry }: ErrorNoteProps) {
  return (
    <Card className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 text-center animate-rise" role="alert">
      <Art emoji="🙈" size={96} />
      <h1 className="text-2xl font-bold">That did not work</h1>
      <p className="text-lg text-ink-soft">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} className="mt-2">
          <RotateCcw size={20} aria-hidden /> Try again
        </Button>
      )}
    </Card>
  );
}
