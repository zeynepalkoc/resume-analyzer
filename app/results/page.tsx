"use client";

import { useEffect } from "react";
import { useResumeStore } from "../../lib/resume-store";
import { extractSkills, groupSkills } from "../../lib/skills";
import { diffKeywords } from "../../lib/keywords";
import { calculateATS } from "../../lib/ats";

export default function ResultsPage() {
  const router = useRouter();
  const { data, clear } = useResumeStore();

  useEffect(() => {
    if (!data) router.replace("/");
  }, [data, router]);

  if (!data) return null;

  const skills = extractSkills(data.text);
  const skillGroups = groupSkills(skills);
  const kw = diffKeywords(data.text, data.jdText);
  const ats = calculateATS(data.text, data.jdText);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Results</h1>
            <p className="mt-2 text-zinc-400">
              {data.filename} • {data.chars} karakter
            </p>
          </div>

          <div className="flex gap-2">
            <button
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
              onClick={() => router.push("/")}
            >
              Geri dön
            </button>
            <button
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
              onClick={() => {
                clear();
                router.push("/");
              }}
            >
              Sıfırla
            </button>
          </div>
        </header>

        {/* ATS */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <h2 className="text-lg font-medium">ATS Score</h2>

          <div className="mt-4 flex items-center gap-6">
            <div className="text-4xl font-bold">
              {ats.total}
              <span className="text-sm text-zinc-400"> /100</span>
            </div>

            <p className="text-sm text-zinc-400">
              Basit bir eşleşme skoru. “Nereden puan gitti?” kısmı aşağıda.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-zinc-400">Keyword Match</div>
              <div>{ats.breakdown.keywordScore}/40</div>
            </div>
            <div>
              <div className="text-zinc-400">Skills</div>
              <div>{ats.breakdown.skillScore}/25</div>
            </div>
            <div>
              <div className="text-zinc-400">Structure</div>
              <div>{ats.breakdown.structureScore}/20</div>
            </div>
            <div>
              <div className="text-zinc-400">Impact Words</div>
              <div>{ats.breakdown.impactScore}/15</div>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Skills */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
            <h2 className="text-lg font-medium">Bulunan Yetenekler</h2>
            <p className="mt-1 text-sm text-zinc-400">
              CV metninden yakalananlar.
            </p>

            <div className="mt-4 space-y-4">
              {Object.keys(skillGroups).length === 0 && (
                <p className="text-sm text-zinc-500">
                  Şimdilik bir şey yakalayamadım.
                </p>
              )}

              {Object.entries(skillGroups).map(([cat, list]) => (
                <div key={cat}>
                  <div className="text-xs font-semibold text-zinc-400">{cat}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {list.map((s) => (
                      <span
                        key={s.name}
                        className="rounded-full border border-zinc-700 bg-zinc-950/40 px-3 py-1 text-xs text-zinc-200"
                        title={`matched: ${s.matchedBy}`}
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Missing keywords */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
            <h2 className="text-lg font-medium">Eksik Keyword’ler</h2>
            <p className="mt-1 text-sm text-zinc-400">
              İlan metninde var ama CV’de yok gibi görünenler.
            </p>

            <div className="mt-4 flex items-center gap-3 text-xs text-zinc-500">
              <span>Bulunan: {kw.present.length}</span>
              <span>Eksik: {kw.missing.length}</span>
              <span>Toplam: {kw.jdKeywords.length}</span>
            </div>

            <div className="mt-4">
              {kw.missing.length === 0 ? (
                <p className="text-sm text-zinc-300">
                  Güzel — belirgin bir eksik keyword görünmüyor.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {kw.missing.map((k) => (
                    <span
                      key={k}
                      className="rounded-full border border-zinc-700 bg-zinc-950/40 px-3 py-1 text-xs text-zinc-200"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {kw.present.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-zinc-400">
                  Bulunan keyword’leri göster
                </summary>
                <div className="mt-3 flex flex-wrap gap-2">
                  {kw.present.map((k) => (
                    <span
                      key={k}
                      className="rounded-full border border-zinc-800 bg-zinc-950/20 px-3 py-1 text-xs text-zinc-400"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </details>
            )}
          </section>
        </div>

        {/* Preview */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <h2 className="text-lg font-medium">Çıkan Metin (Preview)</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Metin düzgün mü? Garip çıkıyorsa parsing’i iyileştiririz.
          </p>

          <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
            <pre className="max-h-[360px] whitespace-pre-wrap text-sm text-zinc-200">
              {data.preview}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}