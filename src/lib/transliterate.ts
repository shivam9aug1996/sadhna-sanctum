import { JAAP_CHANTS, JAAP_WORDS, type JaapWord, type MantraChant } from "./mantraDictionary";

export const SACRED_CHIPS = ["ॐ", "श्री", "राधे", "कृष्ण", "राम", "शिव", "नमः", "शिवाय", "जय", "हनुमते"];

export type MantraSuggestion = {
  hi: string;
  en: string;
};

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

type AliasRef = { fold: string; word: JaapWord };

const wordAliases: AliasRef[] = [];

for (const word of JAAP_WORDS) {
  const seen = new Set<string>();
  for (const alias of [word.en, ...word.aliases]) {
    const fold = foldToken(alias);
    if (!fold || seen.has(fold)) continue;
    seen.add(fold);
    wordAliases.push({ fold, word });
  }
}

/** Collapse roman spellings so sh/s, w/v, and long vowels compare equal. */
export function foldToken(raw: string): string {
  let s = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return "";
  s = s.replace(/ph/g, "f");
  s = s.replace(/w/g, "v");
  s = s.replace(/x/g, "ks");
  s = s.replace(/sh/g, "s");
  s = s.replace(/aa/g, "a").replace(/ee/g, "i").replace(/ii/g, "i").replace(/oo/g, "u").replace(/uu/g, "u");
  s = s.replace(/ei/g, "ai");
  s = s.replace(/([a-z])\1+/g, "$1");
  return s;
}

function latinTokens(input: string): string[] {
  return input.toLowerCase().match(/[a-z]+/g) ?? [];
}

function squash(input: string): string {
  return latinTokens(input).map(foldToken).join("");
}

function editDistance(a: string, b: string, max: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      cur[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** a/e/i/o/u on the last letter keeps राधा and राधे apart. */
function finalVowelSwap(a: string, b: string): boolean {
  return (
    a.length > 2 &&
    a.length === b.length &&
    a.slice(0, -1) === b.slice(0, -1) &&
    VOWELS.has(a[a.length - 1]) &&
    VOWELS.has(b[b.length - 1]) &&
    a[a.length - 1] !== b[b.length - 1]
  );
}

/** Allowed typo distance, or Infinity when the spellings must stay apart. */
function typoDistance(a: string, b: string): number {
  if (!a || !b) return Infinity;
  if (a === b) return 0;
  if (finalVowelSwap(a, b)) return Infinity;
  const len = Math.max(a.length, b.length);
  const diff = Math.abs(a.length - b.length);
  let max = 0;
  if (len >= 8) max = 2;
  else if (len >= 5) max = 1;
  if (max === 0 || diff > (max === 2 ? 1 : max)) return Infinity;
  if (max === 2 && (a[0] !== b[0] || a[1] !== b[1])) return Infinity;
  const dist = editDistance(a, b, max);
  return dist <= max ? dist : Infinity;
}

function specificity(user: string, alias: string): number {
  if (user === alias) return 0;
  if (alias.startsWith(user)) return alias.length - user.length;
  if (user.startsWith(alias)) return 40 + user.length - alias.length;
  return 80 + Math.abs(user.length - alias.length);
}

export function lookupWord(token: string): JaapWord | null {
  const fold = foldToken(token);
  if (!fold) return null;
  let best: { word: JaapWord; dist: number; spec: number } | null = null;
  let ambiguous = false;
  for (const alias of wordAliases) {
    const dist = fold === alias.fold ? 0 : typoDistance(fold, alias.fold);
    if (dist === Infinity) continue;
    const spec = specificity(fold, alias.fold);
    if (!best || dist < best.dist || (dist === best.dist && spec < best.spec)) {
      best = { word: alias.word, dist, spec };
      ambiguous = false;
      continue;
    }
    if (dist === best.dist && spec === best.spec && alias.word.hi !== best.word.hi) {
      ambiguous = true;
    }
  }
  if (!best || ambiguous) return null;
  return best.word;
}

function wordDistance(user: string, canon: string): number | null {
  const left = foldToken(user);
  const right = foldToken(canon);
  if (!left || !right) return null;
  if (left === right) return 0;
  const userWord = lookupWord(user);
  const canonWord = lookupWord(canon);
  if (userWord && canonWord && userWord.hi === canonWord.hi) return 0;
  const dist = typoDistance(left, right);
  return dist === Infinity ? null : dist;
}

function linesOf(chant: MantraChant): string[] {
  return [chant.en, ...(chant.lines ?? [])];
}

function lineMatchDistance(input: string, line: string): number | null {
  const inputTokens = latinTokens(input);
  const lineTokens = latinTokens(line);
  if (inputTokens.length > 0 && inputTokens.length === lineTokens.length) {
    let sum = 0;
    let matched = true;
    for (let i = 0; i < inputTokens.length; i++) {
      const dist = wordDistance(inputTokens[i], lineTokens[i]);
      if (dist === null) {
        matched = false;
        break;
      }
      sum += dist;
    }
    if (matched) return sum;
  }
  const inputSquash = squash(input);
  const lineSquash = squash(line);
  if (inputSquash && inputSquash === lineSquash) return 0;
  const unspaced = !/\s/.test(input.trim());
  if (
    unspaced &&
    inputSquash.length >= 8 &&
    lineSquash.length >= 8 &&
    Math.abs(inputSquash.length - lineSquash.length) <= 1
  ) {
    const dist = editDistance(inputSquash, lineSquash, 1);
    if (dist === 1) return 1;
  }
  return null;
}

function bestFullMatch(input: string): MantraChant | null {
  let best: { chant: MantraChant; dist: number } | null = null;
  let tied = false;
  for (const chant of JAAP_CHANTS) {
    const dist = chantMatches(input, chant);
    if (dist === null) continue;
    if (!best || dist < best.dist) {
      best = { chant, dist };
      tied = false;
      continue;
    }
    if (dist === best.dist) tied = true;
  }
  if (!best || tied) return null;
  return best.chant;
}

function chantMatches(input: string, chant: MantraChant): number | null {
  let dist: number | null = null;
  for (const line of linesOf(chant)) {
    const next = lineMatchDistance(input, line);
    if (next === null) continue;
    if (dist === null || next < dist) dist = next;
  }
  return dist;
}

function isMostlyDevanagari(input: string): boolean {
  return /[\u0900-\u097F]/.test(input) && !/[a-z]/i.test(input);
}

function normHi(input: string): string {
  return input.replace(/[।॥|]/g, " ").replace(/\s+/g, " ").trim();
}

function transliterateWords(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (/[\u0900-\u097F]/.test(word)) return word;
      const core = word.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "");
      const hit = lookupWord(core);
      return hit ? hit.hi : word;
    })
    .join(" ");
}

export function transliteratePhonetic(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (isMostlyDevanagari(trimmed)) return normHi(trimmed);
  const chant = bestFullMatch(trimmed);
  if (chant) return chant.hi;
  return transliterateWords(trimmed);
}

export function chantForHi(hi: string): MantraSuggestion | null {
  const key = normHi(hi);
  if (!key) return null;
  const chant = JAAP_CHANTS.find((item) => normHi(item.hi) === key);
  return chant ? { hi: chant.hi, en: chant.en } : null;
}

function isTokenPrefix(input: string, line: string): boolean {
  const inputTokens = latinTokens(input);
  const lineTokens = latinTokens(line);
  if (inputTokens.length === 0 || inputTokens.length >= lineTokens.length) return false;
  for (let i = 0; i < inputTokens.length; i++) {
    const last = i === inputTokens.length - 1;
    if (!last) {
      if (wordDistance(inputTokens[i], lineTokens[i]) === null) return false;
      continue;
    }
    if (wordDistance(inputTokens[i], lineTokens[i]) !== null) return true;
    const left = foldToken(inputTokens[i]);
    const right = foldToken(lineTokens[i]);
    if (left.length >= 3 && right.startsWith(left)) return true;
    return false;
  }
  return false;
}

function isSquashPrefix(input: string, line: string): boolean {
  const left = squash(input);
  const right = squash(line);
  return left.length >= 3 && right.length > left.length && right.startsWith(left);
}

function hintHit(input: string, hint: string): boolean {
  const left = squash(input);
  const right = squash(hint);
  if (left.length < 4 || right.length < 4) return false;
  if (left === right) return true;
  if (right.startsWith(left)) return true;
  if (left.startsWith(right) && right.length >= 6) return true;
  if (left.length >= 6 && Math.abs(left.length - right.length) <= 1 && editDistance(left, right, 1) <= 1) return true;
  return false;
}

function mentions(chant: MantraChant, token: string): boolean {
  return linesOf(chant).some((line) => latinTokens(line).some((part) => wordDistance(part, token) !== null));
}

function crossDeity(word: JaapWord | null, chant: MantraChant, tokenCount: number): boolean {
  return (
    tokenCount === 1 &&
    !!word?.deities?.length &&
    !!chant.deities?.[0] &&
    !word.deities.includes(chant.deities[0])
  );
}

function emptyForDeity(deityId?: string): MantraSuggestion[] {
  const chants = !deityId
    ? JAAP_CHANTS
    : [
        ...JAAP_CHANTS.filter((chant) => chant.deities?.[0] === deityId),
        ...JAAP_CHANTS.filter((chant) => chant.deities?.includes(deityId) && chant.deities[0] !== deityId),
      ];
  return chants.slice(0, 4).map((chant) => ({ hi: chant.hi, en: chant.en }));
}

export function suggestMantras(input: string, deityId?: string): MantraSuggestion[] {
  const trimmed = input.trim();
  if (!trimmed) return emptyForDeity(deityId);
  if (isMostlyDevanagari(trimmed)) {
    const key = normHi(trimmed);
    return JAAP_CHANTS.filter((chant) => normHi(chant.hi).startsWith(key))
      .slice(0, 4)
      .map((chant) => ({ hi: chant.hi, en: chant.en }));
  }

  const tokens = latinTokens(trimmed);
  const word = tokens.length === 1 ? lookupWord(tokens[0]) : null;
  const ranked: Array<{ chant: MantraChant; score: number; index: number }> = [];

  JAAP_CHANTS.forEach((chant, index) => {
    const full = chantMatches(trimmed, chant);
    const tokenPrefix = linesOf(chant).some((line) => isTokenPrefix(trimmed, line));
    const squashPrefix = linesOf(chant).some((line) => isSquashPrefix(trimmed, line));
    const hinted = chant.hints?.some((hint) => hintHit(trimmed, hint)) ?? false;
    const mentioned = !!word && !word.glue && mentions(chant, tokens[0]);
    const sameDevata =
      !!word &&
      !word.glue &&
      !!chant.deities?.[0] &&
      !!word.deities?.includes(chant.deities[0]);
    const related =
      !!word && !word.glue && !!word.deities?.some((id) => chant.deities?.includes(id));

    let score = 0;
    if (full !== null) score = 10000 - Math.min(full, 30);
    else if (tokenPrefix) score = crossDeity(word, chant, tokens.length) ? 4000 : 6000;
    else if (squashPrefix) score = crossDeity(word, chant, tokens.length) ? 4000 : 5000;
    else if (hinted) score = 5200;
    else if (mentioned) score = 3500;
    else if (related) score = 3000;
    else if (sameDevata) score = 4600;
    else return;

    if (sameDevata && full === null) score = Math.max(score, 4600);
    if (mentioned && full === null) score += 500;
    if (hinted && full === null) score = Math.max(score, 5600);
    if (deityId && chant.deities?.includes(deityId)) score += 800;
    ranked.push({ chant, score, index });
  });

  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  const seen = new Set<string>();
  const suggestions: MantraSuggestion[] = [];
  for (const item of ranked) {
    if (seen.has(item.chant.hi)) continue;
    seen.add(item.chant.hi);
    suggestions.push({ hi: item.chant.hi, en: item.chant.en });
    if (suggestions.length === 4) break;
  }
  return suggestions;
}

export function auditMantraDictionary(): string[] {
  const issues: string[] = [];
  const foldOwner = new Map<string, string>();
  for (const word of JAAP_WORDS) {
    const seen = new Set<string>();
    for (const alias of [word.en, ...word.aliases]) {
      const fold = foldToken(alias);
      if (!fold || seen.has(fold)) continue;
      seen.add(fold);
      const prev = foldOwner.get(fold);
      if (prev && prev !== word.hi) issues.push(`fold "${fold}" is ${prev} and ${word.hi}`);
      else foldOwner.set(fold, word.hi);
    }
  }

  const hiOwner = new Map<string, string>();
  const squashOwner = new Map<string, string>();
  for (const chant of JAAP_CHANTS) {
    const prevHi = hiOwner.get(chant.hi);
    if (prevHi) issues.push(`duplicate chant ${chant.hi}`);
    hiOwner.set(chant.hi, chant.en);
    for (const line of linesOf(chant)) {
      const owners = JAAP_CHANTS.filter((other) => chantMatches(line, other) !== null);
      const unique = new Set(owners.map((other) => other.hi));
      if (!unique.has(chant.hi) || unique.size !== 1) {
        issues.push(`"${line}" -> ${[...unique].join(" | ") || "nothing"}`);
      }
      const squashed = squash(line);
      const squashPrev = squashOwner.get(squashed);
      if (squashPrev && squashPrev !== chant.hi) issues.push(`squash "${squashed}" is shared`);
      else squashOwner.set(squashed, chant.hi);
    }
  }

  return issues;
}
