import { toPng } from 'html-to-image';

// TODO: Replace with server-side image generation for higher quality & CORS support
export async function exportMemeAsPng(element, filename = 'magic-meme.png') {
  const dataUrl = await toPng(element, {
    quality: 1,
    pixelRatio: 2,
    cacheBust: true,
    skipFonts: false,
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
  return dataUrl;
}

export async function getMemeDataUrl(element) {
  return toPng(element, {
    quality: 1,
    pixelRatio: 2,
    cacheBust: true,
  });
}
