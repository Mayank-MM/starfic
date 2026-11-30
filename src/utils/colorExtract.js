const DEFAULT_PALETTE = ['#311b92', '#880e4f', '#0f172a'];

/**
 * Extracts 3 dominant ambient colors from an image URL using an offscreen canvas.
 * Falls back gracefully if CORS or image loading fails.
 *
 * @param {string} imageUrl
 * @param {string[]} [fallbackPalette]
 * @returns {Promise<string[]>}
 */
export function extractPalette(imageUrl, fallbackPalette = DEFAULT_PALETTE) {
  if (!imageUrl || typeof document === 'undefined') {
    return Promise.resolve(fallbackPalette);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallbackPalette);
          return;
        }

        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Sample 3 regions: top-left, center, bottom-right
        const samplePoints = [
          [4, 4],
          [12, 12],
          [19, 19],
        ];

        const colors = samplePoints.map(([x, y]) => {
          const idx = (y * size + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          // Keep rich atmospheric color without washing out or going pitch black
          return `rgb(${Math.max(18, Math.min(220, Math.round(r * 0.92)))}, ${Math.max(
            18,
            Math.min(220, Math.round(g * 0.92))
          )}, ${Math.max(24, Math.min(225, Math.round(b * 0.92)))})`;
        });

        resolve(colors);
      } catch {
        resolve(fallbackPalette);
      }
    };

    img.onerror = () => resolve(fallbackPalette);
    img.src = imageUrl;
  });
}
