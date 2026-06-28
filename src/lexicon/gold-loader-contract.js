export const GOLD_LEXICON_FILE = './gold-lexicon.json';

export async function fetchGoldLexicon(fetchImpl = fetch) {
  const res = await fetchImpl(GOLD_LEXICON_FILE, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`Unable to load ${GOLD_LEXICON_FILE}: ${res.status}`);
  return res.json();
}
