import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../../lib/strapi';

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const username = body?.username;
  const email = body?.email;
  const password = body?.password;

  if (!username || !email || !password) {
    return NextResponse.json({ error: 'Missing username, email, or password' }, { status: 400 });
  }

  const response = await fetch(`${getStrapiUrl()}/api/auth/local/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Registration failed' }, { status: response.status });
  }

  const jwt = payload?.jwt;
  if (!jwt) {
    return NextResponse.json({ error: 'No JWT returned from Strapi' }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true, user: payload?.user || null });
  res.cookies.set('strapi_jwt', jwt, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
