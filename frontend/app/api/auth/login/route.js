import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../../lib/strapi';

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const identifier = body?.identifier;
  const password = body?.password;

  if (!identifier || !password) {
    return NextResponse.json({ error: 'Missing identifier or password' }, { status: 400 });
  }

  const response = await fetch(`${getStrapiUrl()}/api/auth/local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Login failed' }, { status: response.status });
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
