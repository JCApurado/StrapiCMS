import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../../lib/strapi';

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function getReview(slug) {
  const payload = await strapiFetch(
    `/api/reviews?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=coverImage`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

async function getRelatedReviews(slug) {
  const payload = await strapiFetch(
    `/api/reviews?filters[slug][$ne]=${encodeURIComponent(slug)}&sort=publishedAt:desc&pagination[pageSize]=3`
  );
  return normalizeCollection(payload);
}

export default async function ReviewDetailPage({ params }) {
  const review = await getReview(params.slug);

  if (!review) {
    return (
      <main className="card">
        <h1>Review not found</h1>
        <p>
          <Link href="/reviews">Back to reviews</Link>
        </p>
      </main>
    );
  }

  const related = await getRelatedReviews(review.slug);

  return (
    <main className="stack">
      <section className="card stack">
        <p>
          <Link href="/reviews">Back to Reviews</Link>
        </p>
        <h1>{review.title}</h1>
        <p className="muted">
          {review.productName || 'Product'}
          {Number.isFinite(review.rating) ? ` · ${review.rating}/10` : ''}
          {review.publishedAt ? ` · ${formatDate(review.publishedAt)}` : ''}
        </p>
        {review.summary ? <p className="muted">{review.summary}</p> : null}
      </section>

      <section className="card">
        {review.content ? (
          <div dangerouslySetInnerHTML={{ __html: review.content }} />
        ) : (
          <p className="muted">No review content yet.</p>
        )}
      </section>

      {related.length ? (
        <section className="stack">
          <h2>Related Reviews</h2>
          <div className="grid-3" role="list">
            {related.map((item) => (
              <Link key={item.id} href={`/reviews/${item.slug}`} className="tile" role="listitem">
                <div className="tile__title">{item.title}</div>
                <div className="tile__meta muted">
                  {item.productName || 'Product'}
                  {Number.isFinite(item.rating) ? ` · ${item.rating}/10` : ''}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
