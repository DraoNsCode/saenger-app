// Edge Function „konto-loeschen“ im Supabase-Projekt der Sänger-App (riykqydzhrdgkweesrze).
// Löscht das Konto, mit dem man angemeldet ist, nie ein anderes: Welches es ist, sagt allein das Zugangstoken.
// Der Fortschritt geht mit (public.fortschritt verweist auf auth.users mit „on delete cascade“).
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

  const { error: fehler } = await admin.auth.admin.deleteUser(data.user.id);
  if (fehler) return antwort({ fehler: 'intern' }, 500);
  return antwort({ ok: true });
});
