import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { createRequire } from "module";

// ✅ PDF-parse için Node canvas polyfill
import { DOMMatrix, ImageData, Path2D } from "@napi-rs/canvas";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;
const require = createRequire(import.meta.url);

// pdf-parse CJS olduğu için require ile alıyoruz
const pdfParse: any = require("pdf-parse");

// Node tarafında eksik global’leri veriyoruz
(globalThis as any).DOMMatrix = DOMMatrix;
(globalThis as any).ImageData = ImageData;
(globalThis as any).Path2D = Path2D;

function isPdf(name: string, type?: string) {
  const n = (name || "").toLowerCase();
  return n.endsWith(".pdf") || type === "application/pdf";
}

function isDocx(name: string, type?: string) {
  const n = (name || "").toLowerCase();
  return (
    n.endsWith(".docx") ||
    type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

function cleanText(raw: string) {
  return (raw || "")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Dosya çok büyük. 8MB altı deneyin." },
        { status: 413 }
      );
    }

    const name = file.name || "resume";
    const type = file.type || "";

    if (!isPdf(name, type) && !isDocx(name, type)) {
      return NextResponse.json(
        { error: "Sadece PDF veya DOCX kabul ediliyor." },
        { status: 415 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());

    let text = "";
    if (isPdf(name, type)) {
      const data = await pdfParse(buf);
      text = data?.text || "";
    } else {
      const result = await mammoth.extractRawText({ buffer: buf });
      text = result.value || "";
    }

    const cleaned = cleanText(text);

    return NextResponse.json({
      ok: true,
      filename: name,
      chars: cleaned.length,
      preview: cleaned.slice(0, 3500),
      text: cleaned,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Dosyayı okurken hata oluştu." },
      { status: 500 }
    );
  }
}