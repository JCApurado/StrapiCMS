import Link from 'next/link';

export const metadata = { title: 'News — Hobbyist' };

// Placeholder data (swap for real Strapi data later)
const FEATURED = {
  slug: 'featured-article',
  title: 'Enhancing Your Hobby Setup: A Game-Changer for Modern Collectors',
  excerpt: 'Discover how the right tools and community can transform your hobby experience from good to extraordinary.',
  category: 'Featured',
  publishedAt: '2026-05-03T00:00:00.000Z',
  readTime: '8 min read',
  coverImage: null, // replace with real image URL from Strapi later
};

const LATEST = [
  {
    slug: 'article-1',
    title: 'Top 10 Must-Have Tools for Scale Model Builders',
    publishedAt: '2026-05-03T00:00:00.000Z',
    readTime: '5 min read',
    coverImage: null,
  },
  {
    slug: 'article-2',
    title: 'How to Display Your Collection Without Breaking the Bank',
    publishedAt: '2026-05-02T00:00:00.000Z',
    readTime: '4 min read',
    coverImage: null,
  },
  {
    slug: 'article-3',
    title: 'Weathering Techniques That Actually Look Realistic',
    publishedAt: '2026-05-01T00:00:00.000Z',
    readTime: '6 min read',
    coverImage: null,
  },
  {
    slug: 'article-4',
    title: 'The Best Hobby Conventions Coming Up This Year',
    publishedAt: '2026-04-30T00:00:00.000Z',
    readTime: '3 min read',
    coverImage: null,
  },
];

const MORE = [
  {
    slug: 'more-1',
    title: 'Our Community Makes the Difference',
    excerpt: 'How hobbyists around the world are connecting and sharing their passion for the craft.',
    category: 'Community',
    publishedAt: '2026-04-28T00:00:00.000Z',
    readTime: '5 min read',
    coverImage: null,
  },
  {
    slug: 'more-2',
    title: 'Beginner\'s Guide to Airbrushing',
    excerpt: 'Everything you need to know to get started with airbrushing for your models and figures.',
    category: 'Guides',
    publishedAt: '2026-04-27T00:00:00.000Z',
    readTime: '10 min read',
    coverImage: null,
  },
  {
    slug: 'more-3',
    title: 'Review: The Best Hobby Lighting of 2026',
    excerpt: 'We tested 12 lighting setups so you don\'t have to. Here\'s what we found.',
    category: 'Reviews',
    publishedAt: '2026-04-26T00:00:00.000Z',
    readTime: '7 min read',
    coverImage: null,
  },
];

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function PlaceholderImage({ style = {} }) {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'rgba(255,255,255,0.2)',
      fontSize: 13,
      letterSpacing: '0.08em',
      ...style,
    }}>
      IMAGE
    </div>
  );
}

export default function NewsIndexPage() {
  return (
    <main className="container stack" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{ marginBottom: 8 }}>
        <div className="kicker">Hobbyist</div>
        <h1 style={{ marginTop: 6 }}>News</h1>
        <p className="muted">The latest hobby news, releases, and announcements.</p>
      </div>

      {/* Featured + Latest Layout */}
      <div style={{
        display: 'grid',
        gap: 16,
        gridTemplateColumns: '1fr',
      }}
        className="news-hero-grid"
      >
        {/* Featured article (big card) */}
        <Link href={`/news/${FEATURED.slug}`} style={{ textDecoration: 'none' }}>
          <div style={{
            position: 'relative',
            borderRadius: 18,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.10)',
            aspectRatio: '16/10',
            background: 'rgba(0,0,0,0.3)',
            cursor: 'pointer',
          }}
            className="featured-card"
          >
            {/* Image or placeholder */}
            {FEATURED.coverImage ? (
              <img src={FEATURED.coverImage} alt={FEATURED.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <PlaceholderImage />
            )}

            {/* Gradient overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%)',
            }} />

            {/* Text content */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              padding: '20px 22px',
            }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 999, padding: '4px 10px',
                fontSize: 12, marginBottom: 10,
                backdropFilter: 'blur(8px)',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.8)', display: 'inline-block' }} />
                {FEATURED.category}
              </div>
              <div style={{ fontSize: 'clamp(16px, 2.2vw, 22px)', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.25, marginBottom: 8 }}>
                {FEATURED.title}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                {formatDate(FEATURED.publishedAt)} · {FEATURED.readTime}
              </div>
            </div>
          </div>
        </Link>

        {/* Latest posts list */}
        <div style={{
          border: '1px solid rgba(255,255,255,0.10)',
          borderRadius: 18,
          padding: '16px 18px',
          background: 'rgba(255,255,255,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)',
            marginBottom: 14,
          }}>
            Latest Posts
          </div>

          {LATEST.map((a, i) => (
            <Link key={a.slug} href={`/news/${a.slug}`} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '12px 0',
                borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
              }}
                className="latest-item"
              >
                {/* Thumbnail */}
                <div style={{
                  width: 64, height: 48, borderRadius: 10, overflow: 'hidden',
                  background: 'rgba(0,0,0,0.25)', flexShrink: 0,
                  border: '1px solid rgba(255,255,255,0.08)',
                }}>
                  {a.coverImage ? (
                    <img src={a.coverImage} alt={a.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <PlaceholderImage style={{ fontSize: 10 }} />
                  )}
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 650, fontSize: 14, lineHeight: 1.3,
                    marginBottom: 4,
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {a.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>
                    {formatDate(a.publishedAt)} · {a.readTime}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* More Articles Grid */}
      <div style={{ marginTop: 8 }}>
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: 16,
        }}>
          <h2 style={{ margin: 0 }}>More Articles</h2>
        </div>

        <div className="grid-3">
          {MORE.map((a) => (
            <Link key={a.slug} href={`/news/${a.slug}`} className="tile" style={{ gap: 10 }}>
              {/* Cover image */}
              <div style={{
                aspectRatio: '16/9', borderRadius: 10, overflow: 'hidden',
                background: 'rgba(0,0,0,0.2)',
              }}>
                {a.coverImage ? (
                  <img src={a.coverImage} alt={a.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <PlaceholderImage />
                )}
              </div>

              {/* Category chip */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                fontSize: 12, color: 'rgba(255,255,255,0.55)',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.4)', display: 'inline-block' }} />
                {a.category}
              </div>

              <div className="tile__title">{a.title}</div>
              {a.excerpt && (
                <div className="tile__meta muted" style={{
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {a.excerpt}
                </div>
              )}
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 'auto' }}>
                {formatDate(a.publishedAt)} · {a.readTime}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 6, marginTop: 8,
      }}>
        <button style={{
          width: 36, height: 36, borderRadius: '50%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.10)',
          background: 'rgba(255,255,255,0.03)', cursor: 'pointer', color: 'inherit',
          opacity: 0.4,
        }} disabled aria-label="Previous page">
          ←
        </button>

        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} style={{
            width: 36, height: 36, borderRadius: '50%',
            border: n === 1 ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.10)',
            background: n === 1 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.03)',
            color: 'inherit', cursor: 'pointer', fontSize: 14, fontWeight: n === 1 ? 700 : 400,
          }}>
            {n}
          </button>
        ))}

        <button style={{
          width: 36, height: 36, borderRadius: '50%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.10)',
          background: 'rgba(255,255,255,0.03)', cursor: 'pointer', color: 'inherit',
        }} aria-label="Next page">
          →
        </button>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (min-width: 880px) {
          .news-hero-grid {
            grid-template-columns: 1.3fr 0.7fr !important;
            align-items: start;
          }
        }
        .featured-card:hover > div:last-child > div:last-child {
          text-decoration: underline;
        }
        .latest-item:hover > div:last-child > div:first-child {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}