import QRCode from 'qrcode';

/**
 * Trigger a browser file download for a data URL or Blob URL.
 */
function triggerDownload(href, filename) {
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Generate a PNG data URL for a given URL string.
 */
export async function generateQrPngDataUrl(text, options = {}) {
  const {
    size = 320,
    darkColor = '#141513',
    lightColor = '#FFFFFF',
    margin = 2,
  } = options;

  return QRCode.toDataURL(text, {
    width: size,
    margin,
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

/**
 * Generate an SVG markup string for a given URL string.
 */
export async function generateQrSvgString(text, options = {}) {
  const {
    size = 320,
    darkColor = '#141513',
    lightColor = '#FFFFFF',
    margin = 2,
  } = options;

  return QRCode.toString(text, {
    type: 'svg',
    width: size,
    margin,
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

/**
 * Download a QR code as a PNG file.
 */
export async function downloadQrPng(text, filename = 'linkpulse-qr.png', options = {}) {
  const dataUrl = await generateQrPngDataUrl(text, options);
  triggerDownload(dataUrl, filename);
}

/**
 * Download a QR code as an SVG file.
 */
export async function downloadQrSvg(text, filename = 'linkpulse-qr.svg', options = {}) {
  const svg = await generateQrSvgString(text, options);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    triggerDownload(url, filename);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
