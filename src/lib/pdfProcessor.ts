import { PdfDocumentInfo, PdfPageImage } from '@/types/project';

/**
 * Reads a File object (PDF) and extracts high-resolution canvas images for all pages.
 */
export async function processPdfFile(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<PdfDocumentInfo> {
  if (typeof window === 'undefined') {
    throw new Error('PDF processing is only supported in the browser.');
  }

  const pdfjsLib = await import('pdfjs-dist');

  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageCount = pdfDoc.numPages;
  const pages: PdfPageImage[] = [];

  for (let i = 1; i <= pageCount; i++) {
    if (onProgress) {
      onProgress(i, pageCount);
    }
    const page = await pdfDoc.getPage(i);
    // Render at 2.5x scale (sufficient for sharp text without blowing up memory)
    const scale = 2.5;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    if (context) {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';

      // Use a white background because JPEG doesn't support transparency
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: context,
        viewport: viewport,
        canvas: canvas,
      } as any).promise;

      // Use JPEG with 0.85 quality to drastically reduce Base64 JSON payload size
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      pages.push({
        pageNumber: i,
        dataUrl,
        width: viewport.width,
        height: viewport.height,
      });
    }
  }

  // Derive initial clean prefix from filename (e.g., "2024 LGS.pdf" -> "2024 LGS")
  const defaultPrefix = file.name.replace(/\.pdf$/i, '').trim();

  return {
    id: `pdf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: file.name,
    yearTagPrefix: defaultPrefix,
    pageCount,
    pages,
  };
}

/**
 * Crops a specific region from a page data URL and returns the cropped image Data URL.
 */
export async function cropQuestionImage(
  pageDataUrl: string,
  crop: { x: number; y: number; width: number; height: number }
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Crop is only supported in browser'));
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(10, crop.width);
      canvas.height = Math.max(10, crop.height);
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Use a white background because JPEG doesn't support transparency
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.drawImage(
        img,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height
      );

      // Use JPEG with 0.85 quality to reduce base64 size drastically
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = (err) => reject(err);
    img.src = pageDataUrl;
  });
}
