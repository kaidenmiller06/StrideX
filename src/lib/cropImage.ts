import type { Area } from 'react-easy-crop';

/**
 * Loads an image from a given source URL and returns a Promise that resolves to an HTMLImageElement.
 * @param src - The source URL of the image to load
 * @returns A Promise that resolves to an HTMLImageElement
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Crops and rotates an image based on the specified area and rotation angle, then returns the result as a Blob in webp format.
 * The output image is scaled down to the specified output size.
 * @param src - The source URL of the image to crop
 * @param area - The area of the image to crop, defined by x, y, width, and height
 * @param rotation - The rotation angle in degrees (default is 0)
 * @param outputSize - The desired width and height of the output image (default is 512)
 * @returns A Promise that resolves to a Blob in webp format
 */
export async function getCroppedBlob(
  src: string,
  area: Area,
  rotation = 0,
  outputSize = 512,
): Promise<Blob> {
  const img = await loadImage(src);
  const rad = (rotation * Math.PI) / 180;

  // Bounding box of the rotated image
  const boxW = Math.abs(Math.cos(rad) * img.width) + Math.abs(Math.sin(rad) * img.height);
  const boxH = Math.abs(Math.sin(rad) * img.width) + Math.abs(Math.cos(rad) * img.height);

  const rotated = document.createElement('canvas');
  rotated.width = boxW;
  rotated.height = boxH;
  const rctx = rotated.getContext('2d')!;
  rctx.translate(boxW / 2, boxH / 2);
  rctx.rotate(rad);
  rctx.translate(-img.width / 2, -img.height / 2);
  rctx.drawImage(img, 0, 0);

  // Crop from the rotated image and scale down to the output size in one step
  const out = document.createElement('canvas');
  out.width = outputSize;
  out.height = outputSize;
  out.getContext('2d')!.drawImage(
    rotated,
    area.x, area.y, area.width, area.height,
    0, 0, outputSize, outputSize,
  );

  return new Promise((resolve, reject) =>
    out.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not export image'))),
      'image/webp',
      0.85,
    ),
  );
}