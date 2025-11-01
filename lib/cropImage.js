/**
 * Creates a cropped image from the source image
 * @param {HTMLImageElement} image - The source image element
 * @param {Object} crop - The crop parameters
 * @param {number} [zoom=1] - The zoom level
 * @returns {Promise<string>} - A promise that resolves to the cropped image URL
 */
export function getCroppedImg(image, crop, zoom = 1) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  canvas.width = image.width * zoom;
  canvas.height = image.height * zoom;

  ctx.drawImage(image, 0, 0, image.width, image.height, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/jpeg');
  });
}