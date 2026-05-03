import Link from 'next/link';
import { getNewsPageContent } from '../../lib/cms';
import { getJwtFromCookies } from '../../lib/server-auth';
import { normalizeCollection, strapiFetch, getMediaUrl } from '../../lib/strapi';

export const metadata = { title: 'News — Hobbyist' };

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function getCoverUrl(item) {
  if (!item) return null;
  return getMediaUrl(item?.coverImage?.url || item?.coverImage?.data?.attributes?.url);
}

function PlaceholderImage({ style = {} }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(255,255,255,0.2)', fontSize: 13, letterSpacing: '0.08em',
      ...style,
    }}>
      IMAGE
    </div>
  );
}

async function getNewsData() {
  try {
    const [pageContent, articlesPayload, jwt] = await Promise.all([
      getNewsPageContent(),
      strapiFetch('/api/articles?sort=publishedAt:desc&pagination[pageSize]=20&populate[0]=coverImage&populate[1]=author'),
      getJwtFromCookies(),
    ]);

    const articles = normalizeCollection(articlesPayload);
    return { pageContent, articles, isLoggedIn: Boolean(jwt) };
  } catch (e) {
    return { pageContent: null, articles: [], isLoggedIn: false };
  }
}

export default async function NewsIndexPage() {
  const { pageContent, articles, isLoggedIn } = await getNewsData();
  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  // For this beautiful layout, we need at least 1 featured, 3 latest, and the rest for "more news".
  // If we don't have enough articles, the layout will degrade gracefully.
  const FEATURED = articles.length > 0 ? [articles[0]] : [];
  const LATEST = articles.length > 1 ? articles.slice(1, 4) : [];
  const MORE = articles.length > 4 ? articles.slice(4) : [];

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', flexWrap: 'wrap',
        gap: 16, marginBottom: 40,
      }}>
        <div>
          <div className="kicker">{header.kicker || 'Hobbyist'}</div>
          <h1 style={{ marginTop: 6, fontSize: 'clamp(32px, 5vw, 48px)' }}>{header.title || 'News'}</h1>
          <p className="muted" style={{ fontSize: 18, maxWidth: 600 }}>
            {header.description || 'Latest drops, industry updates, and community news.'}
          </p>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📰</div>
          <h3>{emptyState.title || 'No news yet'}</h3>
          <p className="muted">{emptyState.description || 'Check back later for the latest updates!'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label && (
            <div style={{ marginTop: 16 }}>
              <Link className="btn btn--primary" href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Top Section: 1 Featured (Left) + 3 Latest (Right) */}
          <div style={{
            display: 'grid', gap: 24, marginBottom: 48,
          }} className="news-hero-grid">

            {/* Left: Featured Article */}
            {FEATURED.map(article => (
              <Link key={article.id} href={`/news/${article.slug}`} style={{ textDecoration: 'none' }}>
                <article style={{
                  height: '100%', minHeight: 400,
                  position: 'relative', borderRadius: 20, overflow: 'hidden',
                  display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                  border: '1px solid rgba(255,255,255,0.1)',
                }} className="featured-card">

                  {/* Background Image */}
                  <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: 'rgba(0,0,0,0.4)' }}>
                    {getCoverUrl(article) ? (
                      <img src={getCoverUrl(article)} alt={article.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <PlaceholderImage />
                    )}
                  </div>

                  {/* Gradient Overlay */}
                  <div style={{
                    position: 'absolute', inset: 0, zIndex: 1,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%)',
                  }} />

                  {/* Content */}
                  <div style={{ position: 'relative', zIndex: 2, padding: '32px' }}>
                    <div style={{
                      display: 'inline-block', padding: '4px 10px',
                      background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
                      borderRadius: 6, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em',
                      textTransform: 'uppercase', marginBottom: 16,
                      border: '1px solid rgba(255,255,255,0.2)',
                    }}>
                      Featured
                    </div>

                    <h2 style={{
                      fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 800,
                      lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: 12,
                      textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                    }}>
                      {article.title}
                    </h2>

                    <p style={{
                      fontSize: 16, color: 'rgba(255,255,255,0.7)',
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                      overflow: 'hidden', marginBottom: 20, maxWidth: '90%',
                    }}>
                      {article.excerpt}
                    </p>

                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>{article.author?.username || 'Admin'}</span>
                      <span>·</span>
                      <span>{timeAgo(article.publishedAt)}</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}

            {/* Right: 3 Latest Articles */}
            {LATEST.length > 0 && (
              <div style={{ display: 'grid', gridTemplateRows: `repeat(${LATEST.length}, 1fr)`, gap: 16 }}>
                {LATEST.map(article => (
                  <Link key={article.id} href={`/news/${article.slug}`} style={{ textDecoration: 'none' }}>
                    <article style={{
                      display: 'flex', gap: 16, alignItems: 'center',
                      padding: 16, borderRadius: 16,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      transition: 'background 0.2s', height: '100%',
                    }} className="latest-card">

                      {/* Thumbnail */}
                      <div style={{
                        width: 100, height: 100, borderRadius: 10, flexShrink: 0,
                        overflow: 'hidden', background: 'rgba(0,0,0,0.2)',
                      }}>
                        {getCoverUrl(article) ? (
                          <img src={getCoverUrl(article)} alt={article.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        ) : (
                          <PlaceholderImage />
                        )}
                      </div>

                      {/* Text */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
                          textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
                          marginBottom: 6,
                        }}>
                          {article.category || 'News'}
                        </div>
                        <h3 style={{
                          fontSize: 16, fontWeight: 700, lineHeight: 1.3,
                          letterSpacing: '-0.01em', marginBottom: 8,
                          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {article.title}
                        </h3>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                          {timeAgo(article.publishedAt)}
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* More News Grid */}
          {MORE.length > 0 && (
            <div style={{ marginTop: 48, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{
                fontSize: 12, fontWeight: 700, letterSpacing: '0.1em',
                textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
                marginBottom: 24,
              }}>
                More News
              </div>

              <div style={{
                display: 'grid', gap: 24,
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              }}>
                {MORE.map(article => (
                  <Link key={article.id} href={`/news/${article.slug}`} style={{ textDecoration: 'none' }}>
                    <article style={{
                      borderRadius: 16, overflow: 'hidden',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      transition: 'transform 0.2s, background 0.2s',
                    }} className="more-card">

                      {/* Thumbnail */}
                      <div style={{
                        aspectRatio: '16/9', overflow: 'hidden',
                        background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.06)',
                      }}>
                        {getCoverUrl(article) ? (
                          <img src={getCoverUrl(article)} alt={article.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        ) : (
                          <PlaceholderImage />
                        )}
                      </div>

                      {/* Text */}
                      <div style={{ padding: 20 }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
                          textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)',
                          marginBottom: 8,
                        }}>
                          {article.category || 'News'}
                        </div>
                        <h3 style={{
                          fontSize: 18, fontWeight: 700, lineHeight: 1.3,
                          letterSpacing: '-0.01em', marginBottom: 10,
                        }}>
                          {article.title}
                        </h3>
                        <p style={{
                          fontSize: 14, color: 'rgba(255,255,255,0.5)',
                          lineHeight: 1.5, marginBottom: 16,
                          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {article.excerpt}
                        </p>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'flex', justifyContent: 'space-between' }}>
                          <span>{article.author?.username || 'Admin'}</span>
                          <span>{formatDate(article.publishedAt)}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        @media (min-width: 900px) {
          .news-hero-grid { grid-template-columns: 1.5fr 1fr !important; }
        }
        @media (max-width: 899px) {
          .news-hero-grid { grid-template-columns: 1fr !important; }
        }
        .featured-card:hover { border-color: rgba(255,255,255,0.3) !important; }
        .latest-card:hover { background: rgba(255,255,255,0.06) !important; }
        .more-card:hover {
          background: rgba(255,255,255,0.04) !important;
          transform: translateY(-2px);
        }
      `}</style>
    </main>
  );
}
