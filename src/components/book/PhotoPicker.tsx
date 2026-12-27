"use client";

import { Camera, Image as ImageIcon } from "lucide-react";
import { useRef } from "react";
import { Art } from "@/components/ui/Art";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type PhotoPickerProps = {
  languageName: string;
  onPick: (photo: File) => void;
};

/** Asks for a photo of a page, from the camera or from the device. */
export function PhotoPicker({ languageName, onPick }: PhotoPickerProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const photo = event.target.files?.[0];
    // Cleared so that picking the same photo again still counts as a change.
    event.target.value = "";
    if (photo) onPick(photo);
  }

  const input = { type: "file", accept: "image/*", className: "hidden", onChange: handleChange } as const;

  return (
    <Card className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 text-center animate-rise">
      <Art emoji="📷" size={150} className="h-28 w-28 animate-pop sm:h-38 sm:w-38" />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Snap your textbook</h1>
      <p className="max-w-md text-lg text-ink-soft">
        Take a photo of a page in {languageName}. Mitthu will read it with you.
      </p>

      <input ref={cameraRef} {...input} capture="environment" aria-label="Take a photo of a page" />
      <input ref={galleryRef} {...input} aria-label="Choose a photo of a page" />
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => cameraRef.current?.click()}>
          <Camera aria-hidden /> Take a photo
        </Button>
        <Button size="lg" variant="outline" onClick={() => galleryRef.current?.click()}>
          <ImageIcon aria-hidden /> Choose one
        </Button>
      </div>

      <p className="max-w-md text-ink-soft">
        Only the page, please: no people, and no names. Sarvam AI reads the photo and may keep it for
        up to 45 days. Shiksha does not keep it.
      </p>
    </Card>
  );
}
