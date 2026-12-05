// Contracciones del inglés. Para añadir una nueva, agrégala a NEG (auxiliar + not) o AFF (sujeto + auxiliar).
const NEG = {do: `don't`, does: `doesn't`, did: `didn't`, is: `isn't`, are: `aren't`, was: `wasn't`, were: `weren't`, have: `haven't`, has: `hasn't`, had: `hadn't`, will: `won't`, can: `can't`};
const AFF = {am: `'m`, is: `'s`, are: `'re`, have: `'ve`, has: `'s`, will: `'ll`, had: `'d`};
const SUBJ = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they']);

// Recibe los tokens de una oración (ver make() en tenses.js) y devuelve los tokens contraídos.
export function contract(tokens) {
  const t = tokens.map(x => x.toLowerCase()), out = [];
  for (let i = 0; i < t.length; i++) {
    const w = t[i];
    if (t[i + 1] === 'not' && NEG[w]) { out.push(NEG[w]); i++; continue; }
    if (i === 1 && AFF[w] && SUBJ.has(t[0])) { out[0] += AFF[w]; continue; }
    out.push(w);
  }
  return out.map((w, i) => (w === 'i' || w.startsWith(`i'`)) ? 'I' + w.slice(1) : i === 0 ? w[0].toUpperCase() + w.slice(1) : w);
}
