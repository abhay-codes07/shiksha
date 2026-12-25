import { Button } from "./Button";
import { Card } from "./Card";

type ErrorNoteProps = {
  message: string;
  onRetry?: () => void;
};

export function ErrorNote({ message, onRetry }: ErrorNoteProps) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center" role="alert">
      <span className="text-6xl" aria-hidden>
        🙈
      </span>
      <p className="font-display text-xl font-bold">Oops! Something went wrong.</p>
      <p className="text-ink-soft">{message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </Card>
  );
}
