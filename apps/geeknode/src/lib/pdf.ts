import type { ExtractedScreen } from "@/stores/wizard";

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `pg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

/**
 * Lazy-loaded pdfjs module. Kept out of the main bundle so the wizard's first
 * paint doesn't pay for the PDF parser unless the user actually drops a PDF.
 */
let pdfjsModule: typeof import("pdfjs-dist") | null = null;

async function loadPdfjs() {
  if (pdfjsModule) return pdfjsModule;
  const [pdfjs, workerUrlModule] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrlModule.default;
  pdfjsModule = pdfjs;
  return pdfjs;
}

export async function extractPdfPages(file: File, scale = 1.4): Promise<ExtractedScreen[]> {
  const pdfjs = await loadPdfjs();
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const out: ExtractedScreen[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to acquire 2D context for PDF rendering");
    await page.render({ canvasContext: ctx, viewport }).promise;
    out.push({
      id: newId(),
      pageNumber: i,
      dataUrl: canvas.toDataURL("image/jpeg", 0.82),
    });
  }
  return out;
}

export async function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
