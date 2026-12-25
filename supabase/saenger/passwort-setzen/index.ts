// Edge Function „passwort-setzen“ im Supabase-Projekt der Sänger-App (riykqydzhrdgkweesrze).
// Setzt einem Sänger ein neues Passwort, wenn er seins vergessen hat (Daniel, 25.12.2026). Mails verschickt die App nicht.
// Das darf nur, wer in der Tabelle public.leitung steht (leitung.sql). Wer fragt, sagt allein das Zugangstoken.
// Bereitgestellt mit verify_jwt = false, das Token prüft getUser hier selbst beim Anmeldedienst.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function antwort(daten: unknown, status = 200) {
  return new Response(JSON.stringify(daten), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

function geheimerSchluessel(): string {
  const neu = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (neu) {
    try {
      const k = JSON.parse(neu).default;
      if (k) return k;
    } catch (_) {
      /* weiter mit dem alten Schlüssel */
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return antwort({ fehler: 'methode' }, 405);

  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return antwort({ fehler: 'anmelden' }, 401);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, geheimerSchluessel(), { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return antwort({ fehler: 'anmelden' }, 401);
  const { data: leitung, error: fehlerLeitung } = await admin.from('leitung').select('user_id').eq('user_id', data.user.id).maybeSingle();
  if (fehlerLeitung) return antwort({ fehler: 'intern' }, 500);
  if (!leitung) return antwort({ fehler: 'verboten' }, 403);

  let daten: Record<string, unknown>;
  try {
    daten = await req.json();
  } catch (_) {
    return antwort({ fehler: 'ungueltig' }, 400);
  }
  const email = String(daten.email ?? '').trim().toLowerCase();
  const passwort = String(daten.passwort ?? '');
  if (passwort.length < 8) return antwort({ fehler: 'passwort' }, 400);
  if (email === data.user.email) return antwort({ fehler: 'eigenes' }, 400);

  // Nach der E-Mail suchen kann die Schnittstelle nicht, also die Liste durchgehen
  let id: string | null = null;
  for (let seite = 1; !id; seite++) {
    const { data: liste, error: fehlerListe } = await admin.auth.admin.listUsers({ page: seite, perPage: 1000 });
    if (fehlerListe) return antwort({ fehler: 'intern' }, 500);
    id = liste.users.find((u) => u.email === email)?.id ?? null;
    if (liste.users.length < 1000) break;
  }
  if (!id) return antwort({ fehler: 'unbekannt' }, 404);

  const { error: fehler } = await admin.auth.admin.updateUserById(id, { password: passwort });
  if (fehler) return antwort({ fehler: /password/i.test(fehler.message) ? 'weak_password' : 'intern' }, fehler.status === 422 ? 400 : 500);
  return antwort({ ok: true });
});
