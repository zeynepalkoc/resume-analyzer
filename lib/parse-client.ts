import mammoth from "mammoth";

function cleanText(raw: string) {
  return (raw || "")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isPdf(file: File) {
  const n = file.name.toLowerCase();
  return n.endsWith(".pdf") || file.type === "application/pdf";
}

export function isDocx(file: File) {
  const n = file.name.toLowerCase();
  return (
    n.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

export async function parseDocx(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return cleanText(result.value || "");
}

export async function parsePdf(file: File) {
  // legacy build client'ta daha stabil
  const pdfjs: any = await import("pdfjs-dist/legacy/build/pdf");

  const bytes = new Uint8Array(await file.arrayBuffer());

  const loadingTask = pdfjs.getDocument({
    data: bytes,
    disableWorker: true, // worker kesin kapalı
  });

  const pdf = await loadingTask.promise;

  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it: any) => it.str).join(" ") + "\n";
  }

  return cleanText(text);
}