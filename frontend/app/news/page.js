import Link from 'next/link';
import { getNewsPageContent } from '../../lib/cms';
import { getMediaUrl, normalizeCollection, strapiFetch } from '../../lib/strapi';

export const metadata = { title: 'News - Hobbyist' };

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function estimateReadMinutes(article) {
  const text = [article?.excerpt, article?.summary, article?.content]
    .filter(Boolean)
    .join(' ')
    .trim();

  if (!text) return 5;
  const words = text.split(/\s+/).length;
  return Math.max(3, Math.round(words / 220));
}

async function getNewsData() {
  const [pageContent, articlesPayload] = await Promise.all([
    getNewsPageContent(),
    strapiFetch('/api/articles?sort=publishedAt:desc&pagination[pageSize]=48&populate=coverImage'),
  ]);

  const articles = normalizeCollection(articlesPayload);
  return { pageContent, articles };
}

export default async function NewsIndexPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const { pageContent, articles } = await getNewsData();

  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  const featured = articles[0] || null;
  const latest = articles.slice(1, 5);
  const moreAll = articles.slice(5);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(moreAll.length / pageSize));
  const currentPageRaw = Number.parseInt(String(resolvedParams?.page || '1'), 10);
  const currentPage = Number.isFinite(currentPageRaw)
    ? Math.min(Math.max(currentPageRaw, 1), totalPages)
    : 1;
  const moreStart = (currentPage - 1) * pageSize;
  const more = moreAll.slice(moreStart, moreStart + pageSize);

  const pageWindowStart = Math.max(1, currentPage - 2);
  const pageWindowEnd = Math.min(totalPages, pageWindowStart + 4);
  const pageNumbers = [];
  for (let p = pageWindowStart; p <= pageWindowEnd; p += 1) pageNumbers.push(p);

  const prevHref = `/news?page=${Math.max(1, currentPage - 1)}`;
  const nextHref = `/news?page=${Math.min(totalPages, currentPage + 1)}`;

  return (
    <main className="stack">
      <section className="card">
        <div className="kicker">{header.kicker || 'Hobbyist'}</div>
        <h1>{header.title || 'News'}</h1>
        <p className="muted">{header.description || 'The latest hobby news, releases, and announcements.'}</p>
      </section>

      {!articles.length ? (
        <section className="card">
          <h2>{emptyState.title || 'No news yet'}</h2>
          <p className="muted">{emptyState.description || 'Publish your first news article.'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label ? (
            <p>
              <Link href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </p>
          ) : null}
        </section>
      ) : (
        <>
          <section className="newsLayout">
            {featured ? (
              <article className="newsFeatureCard">
                <Link href={`/news/${featured.slug}`} className="newsFeatureCard__frame">
                  {featured.coverImage?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getMediaUrl(featured.coverImage.url)} alt={featured.title} className="newsFeatureCard__img" />
                  ) : (
                    <div className="newsFeatureCard__placeholder">IMAGE</div>
                  )}
                </Link>
                <div className="newsFeatureCard__meta">
                  <span className="newsPill">{pageContent?.featuredLabel || 'Featured'}</span>
                  <h3 className="newsFeatureCard__title">
                    <Link href={`/news/${featured.slug}`}>{featured.title}</Link>
                  </h3>
                  <div className="newsMeta muted">
                    {formatDate(featured.publishedAt) || 'May 3'}
                    {' · '}
                    {estimateReadMinutes(featured)} min read
                  </div>
                </div>
              </article>
            ) : null}

            <aside className="newsLatestCard">
              <h2 className="newsLatestCard__heading">{pageContent?.latestLabel || 'Latest posts'}</h2>
              <div className="newsLatestList" role="list">
                {latest.map((article) => (
                  <Link key={article.id} href={`/news/${article.slug}`} role="listitem" className="newsLatestItem">
                    <div className="newsLatestItem__thumb">IMAGE</div>
                    <div>
                      <div className="newsLatestItem__title">{article.title}</div>
                      <div className="newsMeta muted">
                        {formatDate(article.publishedAt) || 'May 1'}
                        {' · '}
                        {estimateReadMinutes(article)} min read
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>
          </section>

          {more.length ? (
            <section className="stack">
              <h2>{pageContent?.moreLabel || 'More articles'}</h2>
              <div className="grid-3" role="list">
                {more.map((article) => (
                  <Link key={article.id} href={`/news/${article.slug}`} role="listitem" className="newsMoreCard">
                    <div className="newsMoreCard__thumb">
                      {article.coverImage?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getMediaUrl(article.coverImage.url)} alt={article.title} className="newsMoreCard__img" />
                      ) : (
                        <div className="newsMoreCard__placeholder">IMAGE</div>
                      )}
                    </div>
                    <div className="newsMeta muted">{article.category || 'Community'}</div>
                    <div className="tile__title">{article.title}</div>
                    {article.excerpt ? <div className="tile__meta muted">{article.excerpt}</div> : null}
                    <div className="newsMeta muted">
                      {formatDate(article.publishedAt) || 'Apr 29'}
                      {' · '}
                      {estimateReadMinutes(article)} min read
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 ? (
                <nav className="newsPager" aria-label="More articles pagination">
                  <Link className={`newsPager__btn${currentPage === 1 ? ' is-disabled' : ''}`} href={prevHref} aria-disabled={currentPage === 1} tabIndex={currentPage === 1 ? -1 : 0}>
                    ←
                  </Link>
                  {pageNumbers.map((p) => (
                    <Link key={p} className={`newsPager__btn${p === currentPage ? ' is-active' : ''}`} href={`/news?page=${p}`}>
                      {p}
                    </Link>
                  ))}
                  <Link className={`newsPager__btn${currentPage === totalPages ? ' is-disabled' : ''}`} href={nextHref} aria-disabled={currentPage === totalPages} tabIndex={currentPage === totalPages ? -1 : 0}>
                    →
                  </Link>
                </nav>
              ) : null}
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
