"use client";

import { Button } from "@/components/ui/Button";

type ListenButtonProps = {
  playing: boolean;
  onClick: () => void;
  label?: string;
};

export function ListenButton({ playing, onClick, label = "Listen" }: ListenButtonProps) {
  return (
    <Button variant="teal" size="lg" onClick={onClick} aria-pressed={playing}>
      <span className={playing ? "animate-wiggle" : ""} aria-hidden>
        {playing ? "🔊" : "🔈"}
      </span>
      {label}
    </Button>
  );
}
