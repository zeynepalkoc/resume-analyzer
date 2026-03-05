import { diffKeywords } from "./keywords";
import { extractSkills } from "./skills";

const IMPACT_WORDS = [
  "improved",
  "increased",
  "reduced",
  "optimized",
  "built",
  "developed",
  "led",
  "designed",
  "implemented",
];

function countImpactWords(text: string) {
  const lower = text.toLowerCase();

  let count = 0;

  for (const word of IMPACT_WORDS) {
    if (lower.includes(word)) {
      count++;
    }
  }

  return count;
}

function scoreImpact(text: string) {
  const count = countImpactWords(text);

  if (count >= 5) return 15;
  if (count >= 3) return 10;
  if (count >= 1) return 5;

  return 0;
}

function scoreStructure(text: string) {
  const lower = text.toLowerCase();

  let score = 0;

  if (lower.includes("experience")) score += 5;
  if (lower.includes("education")) score += 5;
  if (lower.includes("skills")) score += 5;
  if (lower.includes("projects")) score += 5;

  return score;
}

export function calculateATS(cvText: string, jdText: string) {
  const kw = diffKeywords(cvText, jdText);

  const keywordScore =
    kw.jdKeywords.length === 0
      ? 0
      : Math.round((kw.present.length / kw.jdKeywords.length) * 40);

  const skills = extractSkills(cvText);

  let skillScore = 0;

  if (skills.length >= 10) skillScore = 25;
  else if (skills.length >= 6) skillScore = 18;
  else if (skills.length >= 3) skillScore = 10;
  else skillScore = 5;

  const structureScore = scoreStructure(cvText);

  const impactScore = scoreImpact(cvText);

  const total =
    keywordScore + skillScore + structureScore + impactScore;

  return {
    total,
    breakdown: {
      keywordScore,
      skillScore,
      structureScore,
      impactScore,
    },
  };
}