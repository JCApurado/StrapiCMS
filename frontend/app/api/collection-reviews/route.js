import { NextResponse } from 'next/server';
import { getStrapiUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';

export async function POST(req) {
  const jwt = await getJwtFromCookies();
  if (!jwt) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const collectionId = body?.collectionId;
  const rating = body?.rating;
  const reviewBody = body?.body;

  if (!collectionId || !reviewBody) {
    return NextResponse.json({ error: 'Missing collectionId or body' }, { status: 400 });
  }

  const response = await fetch(`${getStrapiUrl()}/api/collection-reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`
    },
    body: JSON.stringify({
      data: {
        collection: collectionId,
        rating,
        body: reviewBody
      }
    })
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json({ error: payload?.error?.message || payload?.message || 'Failed to post review' }, { status: response.status });
  }

  return NextResponse.json(payload);
}
