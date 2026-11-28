export interface PreparedImage {
  base64: string;
  mimeType: string;
  previewDataUrl: string;
  thumbnailDataUrl: string;
}

const MAX_UPLOAD_DIMENSION = 1280;
const THUMBNAIL_DIMENSION = 160;

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode the selected image.'));
    img.src = src;
  });
}

function renderResizedJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): string {
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function prepareImageBlob(blob: Blob): Promise<PreparedImage> {
  const rawDataUrl = await readBlobAsDataUrl(blob);
  const img = await loadImageElement(rawDataUrl);

  const previewDataUrl = renderResizedJpeg(img, MAX_UPLOAD_DIMENSION, 0.86);
  const thumbnailDataUrl = renderResizedJpeg(img, THUMBNAIL_DIMENSION, 0.72);
  const base64 = previewDataUrl.split(',')[1] ?? '';

  return {
    base64,
    mimeType: 'image/jpeg',
    previewDataUrl,
    thumbnailDataUrl,
  };
}

export async function prepareImageFromUrl(url: string): Promise<PreparedImage> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load sample image.');
  }
  const blob = await response.blob();
  return prepareImageBlob(blob);
}

export function captureVideoFrame(video: HTMLVideoElement): PreparedImage {
  if (!video.videoWidth || !video.videoHeight) {
    throw new Error('Camera stream is not ready yet.');
  }
  const scale = Math.min(1, MAX_UPLOAD_DIMENSION / Math.max(video.videoWidth, video.videoHeight));
  const width = Math.max(1, Math.round(video.videoWidth * scale));
  const height = Math.max(1, Math.round(video.videoHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }
  ctx.drawImage(video, 0, 0, width, height);
  const previewDataUrl = canvas.toDataURL('image/jpeg', 0.86);

  const thumbScale = Math.min(1, THUMBNAIL_DIMENSION / Math.max(video.videoWidth, video.videoHeight));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = Math.max(1, Math.round(video.videoWidth * thumbScale));
  thumbCanvas.height = Math.max(1, Math.round(video.videoHeight * thumbScale));
  const thumbCtx = thumbCanvas.getContext('2d');
  if (!thumbCtx) {
    throw new Error('Thumbnail canvas context is unavailable.');
  }
  thumbCtx.drawImage(video, 0, 0, thumbCanvas.width, thumbCanvas.height);
  const thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);

  return {
    base64: previewDataUrl.split(',')[1] ?? '',
    mimeType: 'image/jpeg',
    previewDataUrl,
    thumbnailDataUrl,
  };
}
