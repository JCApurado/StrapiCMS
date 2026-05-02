import Link from 'next/link';
import { normalizeCollection, strapiFetch } from '../../../lib/strapi';

async function getArticleBySlug(slug) {
  const payload = await strapiFetch(
    `/api/articles?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=coverImage&populate=tags`
  );
  const list = normalizeCollection(payload);
  return list[0] || null;
}

export default async function ArticlePage({ params }) {
  const article = await getArticleBySlug(params.slug);

  if (!article) {
    return (
      <main className="card">
        <h1>Not found</h1>
        <p className="muted">This article does not exist.</p>
        <Link href="/news">Back to news</Link>
      </main>
    );
  }

  const coverUrl = article.coverImage?.data?.attributes?.url || article.coverImage?.url;

  return (
    <main className="card">
      <h1>{article.title}</h1>
      {article.excerpt ? <p className="muted">{article.excerpt}</p> : null}
      {coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" src={coverUrl.startsWith('http') ? coverUrl : `${process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337'}${coverUrl}`} style={{ width: '100%', height: 'auto', borderRadius: 12 }} />
      ) : null}
      <div className="card">
        <div style={{ whiteSpace: 'pre-wrap' }}>{article.content}</div>
      </div>
      <p>
        <Link href="/news">Back</Link>
      </p>
    </main>
  );
}
