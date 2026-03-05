"use client";
import { isPdf, isDocx, parsePdf, parseDocx } from "../lib/parse-client";
import { useRef, useState } from "react";
import { isSupportedFile, MAX_BYTES, prettyKB } from "../lib/file-utils";

type ResumeFileMeta = {
  file: File;
  name: string;
  sizeLabel: string;
};

type ParseResult = {
  filename: string;
  chars: number;
  preview: string;
  text: string;
};

async function parseResumeViaApi(file: File): Promise<ParseResult> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/api/parse-resume", {
    method: "POST",
    body: form,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "Parse başarısız.");

  return {
    filename: data.filename,
    chars: data.chars,
    preview: data.preview,
    text: data.text,
  };
}

export default function Page() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [resumeFile, setResumeFile] = useState<ResumeFileMeta | null>(null);
  const [jdText, setJdText] = useState("");
  const [uiError, setUiError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParseResult | null>(null);

  const analyzeEnabled =
    Boolean(resumeFile) && jdText.trim().length >= 40 && !loading;

  const openFilePicker = () => inputRef.current?.click();

  const removeFile = () => {
    setResumeFile(null);
    setParsed(null);
    setUiError(null);
  };

  const acceptFile = (file: File) => {
    setUiError(null);
    setParsed(null);

    if (!isSupportedFile(file)) {
      setUiError("Sadece PDF veya DOCX kabul ediliyor.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUiError("Dosya çok büyük. 8MB altı deneyin.");
      return;
    }

    setResumeFile({
      file,
      name: file.name,
      sizeLabel: prettyKB(file.size),
    });
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) acceptFile(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) acceptFile(file);
  };

  const onAnalyze = async () => {
    if (!resumeFile) return;

    setUiError(null);
    setLoading(true);
    setParsed(null);

    try {
      const data = await parseResumeViaApi(resumeFile.file);
      setParsed(data);
    } catch (e: any) {
      setUiError(e?.message || "Bir şey ters gitti.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">
            Resume Analyzer
          </h1>
          <p className="mt-2 text-zinc-400">
            CV’ni yükle, ilan metnini ekle. Metni server’da çıkarıp preview
            göstereceğiz.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upload */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
            <h2 className="text-lg font-medium">CV</h2>
            <p className="mt-1 text-sm text-zinc-400">
              PDF/DOCX olur. 8MB’a kadar.
            </p>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              role="button"
              tabIndex={0}
              onClick={openFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openFilePicker();
              }}
              className="mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-700 p-8 transition hover:border-zinc-500"
            >
              <div className="text-center">
                <div className="text-sm text-zinc-300">
                  Dosyayı buraya bırak ya da seçmek için tıkla
                </div>
                <div className="mt-1 text-xs text-zinc-500">.pdf / .docx</div>
              </div>

              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={onFileChange}
              />
            </div>

            {resumeFile && (
              <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{resumeFile.name}</div>
                    <div className="mt-1 text-xs text-zinc-500">
                      {resumeFile.sizeLabel}
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                  >
                    Kaldır
                  </button>
                </div>
              </div>
            )}

            {uiError && <p className="mt-3 text-sm text-red-300">{uiError}</p>}
          </section>

          {/* JD */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
            <h2 className="text-lg font-medium">İlan Metni</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Eşleşmeyi buna göre hesaplayacağız.
            </p>

            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="İlan metnini buraya yapıştır…"
              className="mt-4 h-56 w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
            />

            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-zinc-500">
                {jdText.trim().length} karakter
              </div>

              <button
                onClick={onAnalyze}
                disabled={!analyzeEnabled}
                className={[
                  "rounded-xl px-4 py-2 text-sm font-medium transition",
                  analyzeEnabled
                    ? "bg-zinc-100 text-zinc-950 hover:bg-white"
                    : "cursor-not-allowed bg-zinc-800 text-zinc-500",
                ].join(" ")}
              >
                {loading ? "Okunuyor…" : "Analiz Et"}
              </button>
            </div>

            {!resumeFile && (
              <p className="mt-3 text-xs text-zinc-500">
                Önce CV’yi seçersen buton aktif olur.
              </p>
            )}
          </section>
        </div>

        {/* Preview */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium">Çıkan Metin (Preview)</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Metin düzgün çıkıyorsa sıradaki adım: skill + keyword + ATS.
              </p>
            </div>

            {parsed && (
              <div className="text-right text-xs text-zinc-500">
                <div>{parsed.filename}</div>
                <div>{parsed.chars} karakter</div>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
            {loading && <p className="text-sm text-zinc-400">Dosya okunuyor…</p>}

            {!loading && !parsed && (
              <p className="text-sm text-zinc-500">
                Henüz bir şey yok. CV yükleyip “Analiz Et” deyince burada metin
                görünecek.
              </p>
            )}

            {!loading && parsed && (
              <pre className="max-h-[360px] whitespace-pre-wrap text-sm text-zinc-200">
                {parsed.preview}
              </pre>
            )}
          </div>
        </section>

        <footer className="mt-10 text-xs text-zinc-600">
          v0.3 • Server-side parse (no worker)
        </footer>
      </div>
    </div>
  );
}