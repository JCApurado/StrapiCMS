import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../../lib/strapi';

async function getReviewBySlug(slug) {
  const payload = await strapiFetch(
    `/api/reviews?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=coverImage&populate=tags`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

export default async function ReviewPage({ params }) {
  const review = await getReviewBySlug(params.slug);

  if (!review) {
    return (
      <main className="card">
        <h1>Not found</h1>
        <p className="muted">This review does not exist.</p>
        <Link href="/reviews">Back to reviews</Link>
      </main>
    );
  }

  const coverUrl = review.coverImage?.data?.attributes?.url || review.coverImage?.url;

  return (
    <main className="card">
      <h1>{review.title}</h1>
      <p className="muted">
        {review.productName ? `Product: ${review.productName}` : ''}
        {typeof review.rating === 'number' ? ` • Rating: ${review.rating}/10` : ''}
      </p>
      {coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" src={coverUrl.startsWith('http') ? coverUrl : `${process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337'}${coverUrl}`} style={{ width: '100%', height: 'auto', borderRadius: 12 }} />
      ) : null}
      <div className="card">
        <div style={{ whiteSpace: 'pre-wrap' }}>{review.content}</div>
      </div>
      <p>
        <Link href="/reviews">Back</Link>
      </p>
    </main>
  );
}
