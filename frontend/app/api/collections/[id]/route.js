import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../../lib/strapi';
import { getJwtFromCookies } from '../../../../lib/server-auth';

export async function PUT(req, { params }) {
  const jwt = await getJwtFromCookies();
  const { id } = await params;
  
  if (!jwt) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { title, description, items } = body || {};

  if (!title || !items) {
    return NextResponse.json({ error: 'Missing title or items' }, { status: 400 });
  }

  const response = await fetch(`${getStrapiUrl()}/api/collections/${id}`, {
    method: 'PUT',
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
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Failed to update collection' }, { status: response.status });
  }

  return NextResponse.json(payload);
}
