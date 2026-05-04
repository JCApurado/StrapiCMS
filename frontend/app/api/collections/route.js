import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';

export async function POST(req) {
  const jwt = await getJwtFromCookies();
  if (!jwt) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const title = body?.title;
  const description = body?.description;
  const items = Array.isArray(body?.items) ? body.items : [];

  if (!title || items.length === 0) {
    return NextResponse.json({ error: 'Missing title or items' }, { status: 400 });
  }

  const response = await fetch(`${getStrapiUrl()}/api/collections`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`
    },
    body: JSON.stringify({
      data: {
        title,
        description,
        items,
      }
    })
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Failed to create collection' }, { status: response.status });
  }

  return NextResponse.json(payload);
}
