/**
 * Turns an uploaded image file into a square avatar data URL.
 * Centre-crops to a square, draws at 256px (3× the 80px avatar) and encodes
 * as JPEG so the result stays small enough for localStorage.
 */

const AVATAR_SIZE = 256;
const MAX_FILE_BYTES = 20 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image.'));
    };
    image.src = url;
  });
}

export async function makeAvatarDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file.');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('That image is too large.');
  }

  const image = await loadImage(file);
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error('Could not read that image.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable.');

  // Flatten transparent images onto white before JPEG encoding.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);

  const scale = Math.max(AVATAR_SIZE / image.naturalWidth, AVATAR_SIZE / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(
    image,
    (AVATAR_SIZE - drawWidth) / 2,
    (AVATAR_SIZE - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );

  return canvas.toDataURL('image/jpeg', 0.86);
}
