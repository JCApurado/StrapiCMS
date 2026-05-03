import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../../lib/strapi';

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

async function getCollectionBySlug(slug) {
  const payload = await strapiFetch(
    `/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=owner&populate[items][populate]=images`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

async function getCollectionReviews(collectionId) {
  const payload = await strapiFetch(
    `/api/collection-reviews?filters[collection][id][$eq]=${collectionId}&sort=createdAt:desc&populate=reviewer`
  );
  return normalizeCollection(payload);
}

export default async function CollectionDetailPage({ params }) {
  const collection = await getCollectionBySlug(params.slug);

  if (!collection) {
    return (
      <main className="card">
        <h1>Collection not found</h1>
        <p>
          <Link href="/collections">Back to collections</Link>
        </p>
      </main>
    );
  }

  const reviews = await getCollectionReviews(collection.id);
  const items = Array.isArray(collection.items) ? collection.items : [];

  return (
    <main className="stack">
      <section className="card stack">
        <p>
          <Link href="/collections">All Collections</Link>
        </p>
        <h1>{collection.title}</h1>
        <p className="muted">
          By {collection?.owner?.username || 'user'}
          {collection.publishedAt ? ` · ${formatDate(collection.publishedAt)}` : ''}
          {items.length ? ` · ${items.length} items` : ''}
        </p>
        {collection.description ? <p className="muted">{collection.description}</p> : null}
      </section>

      <section className="stack">
        <h2>Collection Items</h2>
        {!items.length ? (
          <p className="muted">No items yet.</p>
        ) : (
          <div className="grid-3" role="list">
            {items.map((item, idx) => (
              <article key={`${item.name || 'item'}-${idx}`} className="tile" role="listitem">
                <div className="tile__title">{item.name || 'Untitled item'}</div>
                <div className="tile__meta muted">{item.category || 'other'}</div>
                {item.brand ? <div className="tile__meta muted">Brand: {item.brand}</div> : null}
                {item.series ? <div className="tile__meta muted">Series: {item.series}</div> : null}
                {item.notes ? <div className="tile__meta muted">{item.notes}</div> : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="stack">
        <h2>Collection Reviews</h2>
        {!reviews.length ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          <div className="stack">
            {reviews.map((review) => (
              <article key={review.id} className="card">
                <p className="muted">
                  {review?.reviewer?.username || 'user'}
                  {Number.isFinite(review.rating) ? ` · ${review.rating}/5` : ''}
                </p>
                <p>{review.body}</p>
              </article>
            ))}
          </div>
        )}

        <p>
          <Link href={`/collections/${collection.slug}/review`}>Write a review</Link>
        </p>
      </section>
    </main>
  );
}
