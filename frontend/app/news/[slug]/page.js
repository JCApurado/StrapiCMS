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

async function getArticle(slug) {
  const payload = await strapiFetch(
    `/api/articles?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=coverImage`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

async function getRelatedArticles(slug) {
  const payload = await strapiFetch(
    `/api/articles?filters[slug][$ne]=${encodeURIComponent(slug)}&sort=publishedAt:desc&pagination[pageSize]=3`
  );
  return normalizeCollection(payload);
}

export default async function ArticleDetailPage({ params }) {
  const article = await getArticle(params.slug);

  if (!article) {
    return (
      <main className="card">
        <h1>Article not found</h1>
        <p>
          <Link href="/news">Back to news</Link>
        </p>
      </main>
    );
  }

  const related = await getRelatedArticles(article.slug);

  return (
    <main className="stack">
      <section className="card stack">
        <p>
          <Link href="/news">Back to News</Link>
        </p>
        <h1>{article.title}</h1>
        <p className="muted">{formatDate(article.publishedAt)}</p>
        {article.excerpt ? <p className="muted">{article.excerpt}</p> : null}
      </section>

      <section className="card">
        {article.content ? (
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        ) : (
          <p className="muted">No article content yet.</p>
        )}
      </section>

      {related.length ? (
        <section className="stack">
          <h2>Related Articles</h2>
          <div className="grid-3" role="list">
            {related.map((item) => (
              <Link key={item.id} href={`/news/${item.slug}`} className="tile" role="listitem">
                <div className="tile__title">{item.title}</div>
                {item.excerpt ? <div className="tile__meta muted">{item.excerpt}</div> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
