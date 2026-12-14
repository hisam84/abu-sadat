import { ASPECT_RATIOS } from '../data/templates';
import { AspectRatio } from '../types/photocard';

async function toBase64DataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  const res = await fetch(url);
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function prepareSvgClone(svgEl: SVGSVGElement): Promise<SVGSVGElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.removeAttribute('class');
  const images = Array.from(clone.querySelectorAll('image'));
  await Promise.all(
    images.map(async (img) => {
      const href = img.getAttribute('href') || img.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (href && !href.startsWith('data:')) {
        try {
          const dataUrl = await toBase64DataUrl(href);
          img.setAttribute('href', dataUrl);
        } catch {
          // Ignore unreachable URL
        }
      }
    })
  );
  return clone;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function exportPhotocard(
  svgEl: SVGSVGElement | null,
  format: 'png' | 'jpg' | 'svg',
  aspectRatio: AspectRatio,
  baseName: string
): Promise<void> {
  if (!svgEl) return;
  if ('fonts' in document) {
    await document.fonts.ready;
  }

  const clone = await prepareSvgClone(svgEl);
  const serializer = new XMLSerializer();
  const svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);

  if (format === 'svg') {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${baseName}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  const { width, height } = ASPECT_RATIOS[aspectRatio];
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (format === 'jpg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);

    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.94);
    triggerDownload(dataUrl, `${baseName}.${format}`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
