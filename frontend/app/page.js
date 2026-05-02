import Link from 'next/link';
import { getHeroBlock, getLandingPageContent, mapLinks } from '../lib/cms';
import { getMediaUrl, normalizeCollection, strapiFetch } from '../lib/strapi';

async function getHomeData() {
  try {
    const [landingPage, articles, reviews, collections] = await Promise.all([
      getLandingPageContent(),
      strapiFetch('/api/articles?sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage'),
      strapiFetch('/api/reviews?sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage'),
      strapiFetch('/api/collections?sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage'),
    ]);

    return {
      landingPage,
      articles: normalizeCollection(articles),
      reviews: normalizeCollection(reviews),
      collections: normalizeCollection(collections),
      error: null,
    };
  } catch (e) {
    return {
      landingPage: null,
      articles: [],
      reviews: [],
      collections: [],
      error: e?.message || 'Failed to load content.',
    };
  }
}

export default async function HomePage() {
  const data = await getHomeData();
  const heroBlock = getHeroBlock(data.landingPage);
  const heroLinks = mapLinks(heroBlock?.links).slice(0, 2);
  const recentArticles = data.articles.slice(0, 3);
  const recentReviews = data.reviews.slice(0, 3);
  const recentCollections = data.collections.slice(0, 3);
  const featuredArticle = data.articles[0] || null;
  const featuredImageUrl = getMediaUrl(featuredArticle?.coverImage?.data?.attributes?.url || featuredArticle?.coverImage?.url);
  const heroImageUrl = getMediaUrl(heroBlock?.image?.data?.attributes?.url || heroBlock?.image?.url);

  return (
    <main className="stack">
      {data.error ? (
        <section className="card">
          <h1>Content unavailable</h1>
          <p className="muted">{data.error}</p>
        </section>
      ) : null}

      <section className="hero">
        <div className="hero__copy">
          <div className="kicker">{data.landingPage?.title || 'Landing Page'}</div>
          <h1>{heroBlock?.heading || 'Discover the latest releases, builds, and collections'}</h1>
          <p className="muted">
            {data.landingPage?.description || 'Read news and product reviews from authors, then sign in to post your collection and review other collectors.'}
          </p>

          <div className="hero__actions">
            {heroLinks.length ? (
              heroLinks.map((l) => {
                const cls = l.type === 'PRIMARY' ? 'btn btn--primary' : 'btn btn--secondary';
                if (l.isExternal) {
                  return (
                    <a key={`${l.href}-${l.label}`} className={cls} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  );
                }

                return (
                  <Link key={`${l.href}-${l.label}`} className={cls} href={l.href}>
                    {l.label}
                  </Link>
                );
              })
            ) : (
              <>
                <Link className="btn btn--primary" href="/news">Browse news</Link>
                <Link className="btn btn--secondary" href="/collections">Browse collections</Link>
              </>
            )}
          </div>
        </div>

        <div className="hero__media">
          <div className="mediaCard">
            <div className="mediaCard__frame">
              {heroImageUrl || featuredImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" src={heroImageUrl || featuredImageUrl} className="mediaCard__img" />
              ) : (
                <div className="mediaCard__placeholder">Featured content</div>
              )}
            </div>
            <div className="mediaCard__meta">
              <div className="muted">Featured news</div>
              {featuredArticle ? (
                <Link href={`/news/${featuredArticle.slug}`} className="mediaCard__title">
                  {featuredArticle.title}
                </Link>
              ) : (
                <div className="mediaCard__title">Publish your first article in Strapi</div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="stack">
        <div className="stack">
          <h2>Latest news</h2>
          {recentArticles.length === 0 ? (
            <p className="muted">No news yet.</p>
          ) : (
            <div className="grid-3" role="list">
              {recentArticles.map((a) => (
                <Link key={a.id} role="listitem" className="tile" href={`/news/${a.slug}`}>
                  <div className="tile__title">{a.title}</div>
                  {a.excerpt ? <div className="tile__meta muted">{a.excerpt}</div> : null}
                </Link>
              ))}
            </div>
          )}
          <p>
            <Link href="/news">View all news</Link>
          </p>
        </div>

        <div className="stack">
          <h2>Latest reviews</h2>
          {recentReviews.length === 0 ? (
            <p className="muted">No reviews yet.</p>
          ) : (
            <div className="grid-3" role="list">
              {recentReviews.map((r) => (
                <Link key={r.id} role="listitem" className="tile" href={`/reviews/${r.slug}`}>
                  <div className="tile__title">{r.title}</div>
                  {r.productName ? <div className="tile__meta muted">Product: {r.productName}</div> : null}
                </Link>
              ))}
            </div>
          )}
          <p>
            <Link href="/reviews">View all reviews</Link>
          </p>
        </div>

        <div className="stack">
          <h2>Latest collections</h2>
          {recentCollections.length === 0 ? (
            <p className="muted">No collections yet.</p>
          ) : (
            <div className="grid-3" role="list">
              {recentCollections.map((c) => (
                <Link key={c.id} role="listitem" className="tile" href={`/collections/${c.slug}`}>
                  <div className="tile__title">{c.title}</div>
                  {c.description ? <div className="tile__meta muted">{c.description}</div> : null}
                </Link>
              ))}
            </div>
          )}
          <p>
            <Link href="/collections">Browse collections</Link>
          </p>
        </div>

        <div className="card">
          <h3>Post yours</h3>
          <p className="muted">Sign in to post your collection and review other collections.</p>
          <div className="hero__actions">
            <Link className="btn btn--secondary" href="/account">Go to account</Link>
            <Link className="btn btn--primary" href="/collections/new">Post a collection</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
