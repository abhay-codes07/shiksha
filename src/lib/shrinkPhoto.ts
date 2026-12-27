/**
 * Redraws a photo smaller, as a JPEG that is still plenty for reading print. This also leaves behind
 * everything a camera hides in the file, such as where the photo was taken.
 */
export async function shrinkPhoto(photo: Blob): Promise<Blob> {
  const image = await createImageBitmap(photo, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d")!;
  // Without this, see-through parts of a PNG would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((small) => (small ? resolve(small) : reject(new Error("No picture."))), "image/jpeg", 0.85);
  });
}
