import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';

export async function POST(req) {
  const jwt = await getJwtFromCookies();
  if (!jwt) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const formData = await req.formData();

  const response = await fetch(`${getStrapiUrl()}/api/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
    body: formData,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    console.error('Strapi upload error:', payload);
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Failed to upload' }, { status: response.status });
  }

  return NextResponse.json(payload);
}
