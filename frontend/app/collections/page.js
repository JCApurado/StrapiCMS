import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../lib/strapi';

export default async function CollectionsIndexPage() {
  const payload = await strapiFetch('/api/collections?sort=publishedAt:desc&pagination[pageSize]=50');
  const collections = normalizeCollection(payload);

  return (
    <main className="card">
      <h1>Collections</h1>
      <p>
        <Link href="/collections/new">Post a collection</Link>
      </p>
      {collections.length === 0 ? (
        <p className="muted">No collections yet.</p>
      ) : (
        collections.map((c) => (
          <div key={c.id} className="card">
            <h3>
              <Link href={`/collections/${c.slug}`}>{c.title}</Link>
            </h3>
            {c.description ? <p className="muted">{c.description}</p> : null}
          </div>
        ))
      )}
    </main>
  );
}
