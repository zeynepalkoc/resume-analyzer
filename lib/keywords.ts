import { normalizeText, uniq } from "./text";
import { SKILLS_DB } from "./skills-db";

const STOP = new Set([
  "and","or","the","a","an","to","of","in","for","with","on","at","as","is","are",
  "we","you","your","our","this","that","from","by","be","will","can","should",
  // TR
  "ve","veya","ile","için","icin","olan","olarak","bir","bu","şu","su","da","de",
  "gibi","en","çok","cok","ile","üzere","uzere","gereken","aranan",
]);

// JD tarafında sık geçen ama skill db’de olmayabilecek “iş kelimeleri”
const ROLE_KEYWORDS = [
  "frontend",
  "backend",
  "fullstack",
  "rest",
  "graphql",
  "microservices",
  "ci/cd",
  "cicd",
  "agile",
  "scrum",
  "testing",
  "unit test",
  "performance",
  "responsive",
  "accessibility",
  "seo",
];

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function contains(text: string, phrase: string) {
  const p = escapeRegExp(phrase);
  const re = new RegExp(`(^|\\s)${p}($|\\s)`, "i");
  return re.test(text);
}

export type KeywordResult = {
  jdKeywords: string[];
  missing: string[];
  present: string[];
};

export function extractJdKeywords(jdRaw: string, limit = 25) {
  const jd = normalizeText(jdRaw);
  if (!jd) return [];

  // 1) DB skill isimleri + alias’lar JD’de geçiyorsa onları al
  const skillTokens: string[] = [];
  for (const s of SKILLS_DB) {
    const candidates = uniq([s.name, ...(s.aliases || [])]).map(normalizeText);
    const hit = candidates.find((c) => c && contains(jd, c));
    if (hit) skillTokens.push(normalizeText(s.name)); // standart isimle yaz
  }

  // 2) role keyword’leri kontrol et
  const roleTokens = ROLE_KEYWORDS.filter((k) => contains(jd, normalizeText(k))).map(normalizeText);

  // 3) JD’den genel token’lar (çok uzun listeyi kırpıyoruz)
  const words = jd.split(" ").filter((w) => {
    if (w.length < 3) return false;
    if (STOP.has(w)) return false;
    if (/^\d+$/.test(w)) return false;
    return true;
  });

  // frekans
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);

  const topGeneral = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .filter((w) => !skillTokens.includes(w) && !roleTokens.includes(w))
    .slice(0, 20);

  // Birleştir, tekrarı kır, limit uygula
  const combined = uniq([...skillTokens, ...roleTokens, ...topGeneral]).slice(0, limit);
  return combined;
}

export function diffKeywords(cvRaw: string, jdRaw: string): KeywordResult {
  const cv = normalizeText(cvRaw);
  const jdKeywords = extractJdKeywords(jdRaw);

  const present: string[] = [];
  const missing: string[] = [];

  for (const k of jdKeywords) {
    if (contains(cv, k)) present.push(k);
    else missing.push(k);
  }

  return { jdKeywords, present, missing };
}