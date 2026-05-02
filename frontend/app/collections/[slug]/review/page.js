import Link from 'next/link';
import CreateCollectionReviewForm from '../../../../frontend-components/CreateCollectionReviewForm';
import { getJwtFromCookies } from '../../../../lib/server-auth';
import { normalizeCollection, strapiFetch } from '../../../../lib/strapi';

async function getCollectionBySlug(slug) {
  const payload = await strapiFetch(`/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}`);
  const list = normalizeCollection(payload);
  return list[0] || null;
}

export default async function ReviewCollectionPage({ params }) {
  const token = await getJwtFromCookies();

  if (!token) {
    return (
      <main className="card">
        <h1>Write a review</h1>
        <p className="muted">You need to sign in first.</p>
        <p>
          <Link href="/login">Sign in</Link>
        </p>
      </main>
    );
  }

  const collection = await getCollectionBySlug(params.slug);
  if (!collection) {
    return (
      <main className="card">
        <h1>Not found</h1>
        <Link href="/collections">Back</Link>
      </main>
    );
  }

  return (
    <main className="card">
      <h1>Review: {collection.title}</h1>
      <CreateCollectionReviewForm collectionId={collection.id} slug={collection.slug} />
    </main>
  );
}
