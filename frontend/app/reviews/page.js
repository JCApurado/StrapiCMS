import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../lib/strapi';

export default async function ReviewsIndexPage() {
  const payload = await strapiFetch('/api/reviews?sort=publishedAt:desc&pagination[pageSize]=50');
  const reviews = normalizeCollection(payload);

  return (
    <main className="card">
      <h1>Reviews</h1>
      {reviews.length === 0 ? (
        <p className="muted">No reviews yet.</p>
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="card">
            <h3>
              <Link href={`/reviews/${r.slug}`}>{r.title}</Link>
            </h3>
            <p className="muted">
              {r.productName ? `Product: ${r.productName}` : ''}
              {typeof r.rating === 'number' ? ` • Rating: ${r.rating}/10` : ''}
            </p>
            {r.summary ? <p className="muted">{r.summary}</p> : null}
          </div>
        ))
      )}
    </main>
  );
}
