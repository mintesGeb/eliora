// Supabase Edge Function "bible": reads a Bible passage from API.Bible for the app, so the
// API.Bible key stays on the server (secret API_BIBLE_KEY) and never ships inside the app.
//
//   GET /functions/v1/bible?ref=Luke%201:5-25,%2057-66&v=NIV
//   -> { reference, version, parts: [{ reference, text }], copyright }
//
// ref is a story's passage as written in the app ("Luke 15:11-32", "Exodus 14:21-31; 15:20-21",
// "Esther 2-8"); v is NIV, NKJV, AMP or KJV. Deploy: .github/workflows/eliora-bible-function.yml.

const BIBLES: Record<string, string> = {
  NIV: '78a9f6124f344018-01',
  NKJV: '63097d2a0a2f7db3-01',
  AMP: 'a81b73293d3080c9-01',
  KJV: 'de4e12af7f28f599-02',
};

const BOOKS: Record<string, string> = {
  genesis: 'GEN', exodus: 'EXO', leviticus: 'LEV', numbers: 'NUM', deuteronomy: 'DEU', joshua: 'JOS', judges: 'JDG',
  ruth: 'RUT', '1 samuel': '1SA', '2 samuel': '2SA', '1 kings': '1KI', '2 kings': '2KI', '1 chronicles': '1CH',
  '2 chronicles': '2CH', ezra: 'EZR', nehemiah: 'NEH', esther: 'EST', job: 'JOB', psalm: 'PSA', psalms: 'PSA',
  proverbs: 'PRO', ecclesiastes: 'ECC', isaiah: 'ISA', jeremiah: 'JER', daniel: 'DAN', jonah: 'JON', micah: 'MIC',
  matthew: 'MAT', mark: 'MRK', luke: 'LUK', john: 'JHN', acts: 'ACT', romans: 'ROM', '1 corinthians': '1CO',
  '2 corinthians': '2CO', galatians: 'GAL', ephesians: 'EPH', philippians: 'PHP', colossians: 'COL', hebrews: 'HEB',
  james: 'JAS', '1 peter': '1PE', '1 john': '1JN', revelation: 'REV',
};

/** "Luke 1:5-25, 57-66; 2:1" -> [{ id: 'LUK.1.5-LUK.1.25', label: 'Luke 1:5-25' }, ...] */
export function parseReference(ref: string): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  let book = '', name = '', chapter = 0;
  for (const seg of ref.split(';').map((s) => s.trim()).filter(Boolean)) {
    let rest = seg;
    const m = seg.match(/^((?:[123]\s)?[A-Za-z]+)\s+(.*)$/);
    if (m && BOOKS[m[1].toLowerCase()]) { name = m[1]; book = BOOKS[m[1].toLowerCase()]; rest = m[2]; }
    if (!book) continue;
    for (const piece of rest.split(',').map((s) => s.trim()).filter(Boolean)) {
      // c:v-c:v | c:v-v | c:v | c-c | c | v-v (after a chapter) | v
      let r: RegExpMatchArray | null;
      if ((r = piece.match(/^(\d+):(\d+)-(\d+):(\d+)$/))) {
        chapter = +r[3];
        out.push({ id: `${book}.${r[1]}.${r[2]}-${book}.${r[3]}.${r[4]}`, label: `${name} ${piece}` });
      } else if ((r = piece.match(/^(\d+):(\d+)-(\d+)$/))) {
        chapter = +r[1];
        out.push({ id: `${book}.${r[1]}.${r[2]}-${book}.${r[1]}.${r[3]}`, label: `${name} ${piece}` });
      } else if ((r = piece.match(/^(\d+):(\d+)$/))) {
        chapter = +r[1];
        out.push({ id: `${book}.${r[1]}.${r[2]}`, label: `${name} ${piece}` });
      } else if ((r = piece.match(/^(\d+)-(\d+)$/))) {
        if (chapter && out.length && out[out.length - 1].id.startsWith(`${book}.${chapter}.`)) {
          out.push({ id: `${book}.${chapter}.${r[1]}-${book}.${chapter}.${r[2]}`, label: `${name} ${chapter}:${piece}` });
        } else {
          out.push({ id: `${book}.${r[1]}-${book}.${r[2]}`, label: `${name} ${piece}` });
        }
      } else if ((r = piece.match(/^(\d+)$/))) {
        if (chapter && out.length && out[out.length - 1].id.startsWith(`${book}.${chapter}.`)) {
          out.push({ id: `${book}.${chapter}.${r[1]}`, label: `${name} ${chapter}:${piece}` });
        } else {
          chapter = 0;
          out.push({ id: `${book}.${r[1]}`, label: `${name} ${piece}` });
        }
      }
    }
  }
  return out;
}

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const url = new URL(req.url);
  const ref = url.searchParams.get('ref') ?? '';
  const v = (url.searchParams.get('v') ?? 'NIV').toUpperCase();
  const bible = BIBLES[v];
  const key = Deno.env.get('API_BIBLE_KEY');
  const parts = parseReference(ref);
  if (!bible || !parts.length || !key || parts.length > 6) {
    return Response.json({ error: !key ? 'not set up' : 'unknown passage or version' }, { status: 400, headers: cors });
  }
  const got = await Promise.all(parts.map(async (p) => {
    const r = await fetch(`https://rest.api.bible/v1/bibles/${bible}/passages/${p.id}?content-type=text&include-verse-numbers=true&include-titles=false&include-notes=false`, { headers: { 'api-key': key } });
    if (!r.ok) return null;
    const j = await r.json();
    return { reference: j.data?.reference ?? p.label, text: String(j.data?.content ?? '').trim(), copyright: j.data?.copyright ?? '' };
  }));
  const ok = got.filter((g): g is NonNullable<typeof g> => !!g && !!g.text);
  if (!ok.length) return Response.json({ error: 'not found' }, { status: 404, headers: cors });
  return Response.json({
    reference: ref, version: v,
    parts: ok.map(({ reference, text }) => ({ reference, text })),
    copyright: ok[0].copyright,
  }, { headers: { ...cors, 'Cache-Control': 'public, max-age=3600' } });
});
