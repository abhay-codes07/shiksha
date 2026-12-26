"use client";

import { Button } from "@/components/ui/Button";
import { SoundIcon } from "./SoundIcon";

type ListenButtonProps = {
  /** Playing or still loading. */
  active: boolean;
  /** The sound can be heard now. */
  sounding: boolean;
  onClick: () => void;
  label?: string;
};

export function ListenButton({ active, sounding, onClick, label = "Listen" }: ListenButtonProps) {
  return (
    <Button variant="teal" size="lg" onClick={onClick} aria-pressed={active}>
      <SoundIcon active={active} sounding={sounding} />
      {label}
    </Button>
  );
}
