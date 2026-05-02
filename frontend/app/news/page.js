import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../lib/strapi';

export default async function NewsIndexPage() {
  const payload = await strapiFetch('/api/articles?sort=publishedAt:desc&pagination[pageSize]=50');
  const articles = normalizeCollection(payload);

  return (
    <main className="card">
      <h1>News</h1>
      {articles.length === 0 ? (
        <p className="muted">No news articles yet.</p>
      ) : (
        articles.map((a) => (
          <div key={a.id} className="card">
            <h3>
              <Link href={`/news/${a.slug}`}>{a.title}</Link>
            </h3>
            {a.excerpt ? <p className="muted">{a.excerpt}</p> : null}
          </div>
        ))
      )}
    </main>
  );
}
