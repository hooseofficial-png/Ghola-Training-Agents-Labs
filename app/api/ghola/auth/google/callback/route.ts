import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { gholaDb, gholaEnv, gholaIn } from '@/lib/ghola';
import { googleIn } from '@/server/src/account';
import { getSetup } from '@/server/src/setup';
import { Err } from '@/server/src/store';
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, jar = await cookies(), st = jar.get('ghola_g')?.value, back = (e = '', to = '/my-agents') => NextResponse.redirect(new URL(e ? '/login?err=google_' + e : to, req.url)); jar.delete({ name: 'ghola_g', path: '/api/ghola/auth/google' });
  if (q.get('error')) return back('cancel'); if (!st || st !== q.get('state') || !q.get('code')) return back('state'); const id = process.env.OAUTH_GHOLA_ID?.trim(), secret = process.env.OAUTH_GHOLA_SECRET?.trim(); if (!id || !secret) return back('off');
  try {
    const t = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code: q.get('code')!, client_id: id, client_secret: secret, redirect_uri: new URL('/api/ghola/auth/google/callback', req.url).toString(), grant_type: 'authorization_code' }), signal: AbortSignal.timeout(10_000) }).then((r) => r.json()); if (!t.access_token) { console.error('[ghola] google', t.error); return back('token'); }
    const me = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: 'Bearer ' + t.access_token }, signal: AbortSignal.timeout(10_000) }).then((r) => r.json()); if (!me.email || me.email_verified !== true) return back('email');
    const uid = await googleIn(gholaDb(), gholaEnv(), { email: String(me.email), name: String(me.name ?? me.email.split('@')[0]) }); await gholaIn(uid); return back('', await getSetup(gholaDb(), uid) ? '/my-agents' : '/start');
  } catch (e) { return back(e instanceof Err ? e.code : 'fail'); }
}
