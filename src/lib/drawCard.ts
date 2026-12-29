import { artFile } from "@/content/art";

/** `caption` says who learnt it. */
export type FamilyCard = { emoji: string; native: string; reading: string; meaning: string; caption: string; color: string };

const WIDTH = 1080, HEIGHT = 1350, MARGIN = 90;

function loadPicture(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const picture = new Image();
    picture.onload = () => resolve(picture);
    picture.onerror = () => reject(new Error("The picture did not load."));
    picture.src = source;
  });
}

/** Draws a card to send to family. It is made in the browser, and goes nowhere unless the child's family shares it. */
export async function drawCard({ emoji, native, reading, meaning, caption, color }: FamilyCard): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const draw = canvas.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  // A script's font file is only fetched once its letters are needed, and a canvas does not wait for it.
  const everything = [native, reading, meaning, caption, "शिक्षा"].join(" ");
  const [picture] = await Promise.all([
    loadPicture(`/art/${artFile(emoji)}`),
    document.fonts.load(font(800, 100), everything),
    document.fonts.load(font(600, 100), everything),
  ]);

  draw.fillStyle = color;
  draw.fillRect(0, 0, WIDTH, HEIGHT);
  draw.fillStyle = "white";
  draw.beginPath();
  draw.roundRect(45, 45, WIDTH - 90, HEIGHT - 90, 60);
  draw.fill();
  draw.drawImage(picture, WIDTH / 2 - 210, 120, 420, 420);

  draw.textAlign = "center";
  draw.textBaseline = "middle";
  /** One line, made smaller until it fits. */
  function write(text: string, y: number, weight: number, size: number, ink: string) {
    draw.fillStyle = ink;
    draw.font = font(weight, size);
    const width = draw.measureText(text).width;
    const room = WIDTH - 2 * MARGIN;
    if (width > room) draw.font = font(weight, Math.floor((size * room) / width));
    draw.fillText(text, WIDTH / 2, y);
  }
  write(native, 680, 800, 150, color);
  if (reading) write(reading, 820, 600, 62, "#555d80");
  write(meaning, 930, 800, 80, "#12183a");
  write(caption, 1115, 600, 52, "#12183a");
  write("शिक्षा", 1215, 800, 60, color);

  // Not canvas.toBlob: it waits for the browser to be idle, which took seconds on a page with moving parts.
  return (await fetch(canvas.toDataURL("image/png"))).blob();
}
