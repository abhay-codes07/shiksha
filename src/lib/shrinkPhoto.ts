/** Plenty for reading print, and a fraction of what a phone camera takes. */
const MAX_SIDE = 1800;
const QUALITY = 0.85;

/**
 * Redraws a photo smaller, as a JPEG. This also leaves behind everything a camera hides in the
 * file, such as where the photo was taken.
 */
export async function shrinkPhoto(photo: Blob): Promise<Blob> {
  const image = await createImageBitmap(photo, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot open photos.");
  // Without this, see-through parts of a PNG would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (small) => (small ? resolve(small) : reject(new Error("That photo could not be opened."))),
      "image/jpeg",
      QUALITY,
    );
  });
}
