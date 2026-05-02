import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../../lib/strapi';

async function getCollectionBySlug(slug) {
  const payload = await strapiFetch(
    `/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=items&populate=coverImage`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

async function getReviewsForCollection(collectionId) {
  const payload = await strapiFetch(
    `/api/collection-reviews?filters[collection][id][$eq]=${collectionId}&sort=createdAt:desc&populate[reviewer][fields][0]=username`
  );
  return normalizeCollection(payload);
}

export default async function CollectionPage({ params }) {
  const collection = await getCollectionBySlug(params.slug);

  if (!collection) {
    return (
      <main className="card">
        <h1>Not found</h1>
        <p className="muted">This collection does not exist.</p>
        <Link href="/collections">Back to collections</Link>
      </main>
    );
  }

  const reviews = await getReviewsForCollection(collection.id);

  return (
    <main className="card">
      <h1>{collection.title}</h1>
      {collection.description ? <p className="muted">{collection.description}</p> : null}

      <div className="card">
        <h2>Items</h2>
        {Array.isArray(collection.items) && collection.items.length > 0 ? (
          collection.items.map((item, idx) => (
            <div key={idx} className="card">
              <div><strong>{item.name}</strong></div>
              <div className="muted">{item.category || 'other'}</div>
              {item.series ? <div className="muted">Series: {item.series}</div> : null}
              {item.brand ? <div className="muted">Brand: {item.brand}</div> : null}
              {item.notes ? <div style={{ whiteSpace: 'pre-wrap' }}>{item.notes}</div> : null}
            </div>
          ))
        ) : (
          <p className="muted">No items listed.</p>
        )}
      </div>

      <div className="card">
        <h2>Reviews</h2>
        <p>
          <Link href={`/collections/${collection.slug}/review`}>Write a review</Link>
        </p>
        {reviews.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="card">
              <div className="muted">
                {r.reviewer?.data?.attributes?.username
                  ? `@${r.reviewer.data.attributes.username}`
                  : 'User'}
                {typeof r.rating === 'number' ? ` • ${r.rating}/5` : ''}
              </div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{r.body}</div>
            </div>
          ))
        )}
      </div>

      <p>
        <Link href="/collections">Back</Link>
      </p>
    </main>
  );
}
