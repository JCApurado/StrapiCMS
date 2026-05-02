import Link from 'next/link';

export const metadata = { title: 'Reviews — Hobbyist' };

// Placeholder data (swap for real Strapi data later)
const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'scale-models', label: 'Scale Models' },
  { key: 'keyboards', label: 'Keyboards' },
  { key: 'cameras', label: 'Cameras' },
  { key: 'tools', label: 'Tools' },
  { key: 'paints', label: 'Paints' },
];

const TOP_RATED = [
  { slug: 'review-top-1', title: 'Tamiya Fine Surface Primer', rating: 10, productName: 'Tamiya' },
  { slug: 'review-top-2', title: 'Keychron Q1 Pro Keyboard', rating: 9, productName: 'Keychron' },
  { slug: 'review-top-3', title: 'Citadel Layer Paint Set', rating: 9, productName: 'Citadel' },
];

const REVIEWS = [
  {
    slug: 'review-1',
    title: 'Tamiya Fine Surface Primer: The Gold Standard for Model Prep',
    excerpt: 'After testing dozens of primers across plastic, resin, and metal kits, Tamiya\'s Fine Surface Primer continues to be the one product every modeler should have on their shelf.',
    productName: 'Tamiya Fine Surface Primer',
    category: 'Paints',
    rating: 10,
    publishedAt: '2026-05-03T00:00:00.000Z',
    coverImage: null,
  },
  {
    slug: 'review-2',
    title: 'Keychron Q1 Pro: A Keyboard That Feels as Good as It Looks',
    excerpt: 'The Q1 Pro is a premium gasket-mounted mechanical keyboard that delivers an exceptional typing experience for hobbyists and professionals alike.',
    productName: 'Keychron Q1 Pro',
    category: 'Keyboards',
    rating: 9,
    publishedAt: '2026-05-02T00:00:00.000Z',
    coverImage: null,
  },
  {
    slug: 'review-3',
    title: 'Bandai MG Gundam RX-78-2 Ver. 3.0 — Still the Best Starter Kit?',
    excerpt: 'Nearly a decade after its release, the Ver. 3.0 remains the benchmark for Master Grade Gundam kits. We revisit it with fresh eyes.',
    productName: 'Bandai MG RX-78-2 Ver. 3.0',
    category: 'Scale Models',
    rating: 8,
    publishedAt: '2026-05-01T00:00:00.000Z',
    coverImage: null,
  },
  {
    slug: 'review-4',
    title: 'Citadel Layer Paints: Consistent Coverage, Every Time',
    excerpt: 'Games Workshop\'s Citadel Layer paints are a staple for miniature painters worldwide. But are they worth the premium price tag in 2026?',
    productName: 'Citadel Layer Paint Set',
    category: 'Paints',
    rating: 9,
    publishedAt: '2026-04-30T00:00:00.000Z',
    coverImage: null,
  },
  {
    slug: 'review-5',
    title: 'Fujifilm X100VI: The Hobby Camera That Does Everything',
    excerpt: 'Fujifilm\'s X100VI is not just a camera — it\'s a creative companion. Here\'s why hobbyist photographers are obsessing over it.',
    productName: 'Fujifilm X100VI',
    category: 'Cameras',
    rating: 10,
    publishedAt: '2026-04-29T00:00:00.000Z',
    coverImage: null,
  },
];

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function StarRating({ rating, outOf = 10 }) {
  const stars = 5;
  const filled = Math.round((rating / outOf) * stars);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ color: '#f5c542', fontSize: 14, letterSpacing: 1 }}>
        {'★'.repeat(filled)}
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>{'★'.repeat(stars - filled)}</span>
      </span>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginLeft: 2 }}>
        {rating}/{outOf}
      </span>
    </span>
  );
}

function PlaceholderImage({ style = {} }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(255,255,255,0.2)', fontSize: 11, letterSpacing: '0.08em',
      ...style,
    }}>
      IMAGE
    </div>
  );
}

export default function ReviewsIndexPage() {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <div className="kicker">Hobbyist</div>
        <h1 style={{ marginTop: 6 }}>Reviews</h1>
        <p className="muted">Honest product reviews from the Hobbyist team — tested, rated, and written for collectors.</p>
      </div>

      {/* Main Layout: Reviews List + Right Panel */}
      <div style={{
        display: 'grid',
        gap: 32,
        gridTemplateColumns: '1fr',
        alignItems: 'start',
      }} className="reviews-layout">

        {/* Left: Reviews List */}
        <div style={{ display: 'grid', gap: 0 }}>

          {/* Category filter chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            {CATEGORIES.map((c, i) => (
              <button key={c.key} style={{
                padding: '7px 14px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.10)',
                background: i === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.03)',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: i === 0 ? 600 : 400,
              }}>
                {c.label}
              </button>
            ))}
          </div>

          {/* Review rows */}
          {REVIEWS.map((r, i) => (
            <Link key={r.slug} href={`/reviews/${r.slug}`} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex',
                gap: 18,
                padding: '22px 0',
                borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.08)',
                alignItems: 'flex-start',
              }} className="review-row">

                {/* Text content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Category + byline */}
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 8 }}>
                    In{' '}
                    <span style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                      {r.category}
                    </span>
                    {' '}· By Admin
                  </div>

                  {/* Title */}
                  <div style={{
                    fontSize: 'clamp(15px, 1.8vw, 18px)',
                    fontWeight: 700,
                    lineHeight: 1.3,
                    letterSpacing: '-0.01em',
                    marginBottom: 8,
                  }} className="review-title">
                    {r.title}
                  </div>

                  {/* Excerpt */}
                  <div style={{
                    fontSize: 14,
                    color: 'rgba(255,255,255,0.55)',
                    lineHeight: 1.55,
                    marginBottom: 12,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {r.excerpt}
                  </div>

                  {/* Footer: rating + product + date */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <StarRating rating={r.rating} />
                    <span style={{
                      fontSize: 12, color: 'rgba(255,255,255,0.35)',
                      borderLeft: '1px solid rgba(255,255,255,0.12)',
                      paddingLeft: 14,
                    }}>
                      {r.productName}
                    </span>
                    <span style={{
                      fontSize: 12, color: 'rgba(255,255,255,0.35)',
                      borderLeft: '1px solid rgba(255,255,255,0.12)',
                      paddingLeft: 14,
                    }}>
                      {formatDate(r.publishedAt)}
                    </span>
                  </div>
                </div>

                {/* Thumbnail */}
                <div style={{
                  width: 120, height: 90, flexShrink: 0,
                  borderRadius: 12, overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(0,0,0,0.25)',
                }}>
                  {r.coverImage ? (
                    <img src={r.coverImage} alt={r.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <PlaceholderImage />
                  )}
                </div>
              </div>
            </Link>
          ))}

          {/* Pagination */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            marginTop: 32, paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}>
            <button style={{
              width: 36, height: 36, borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.10)',
              background: 'rgba(255,255,255,0.03)',
              color: 'inherit', cursor: 'pointer', opacity: 0.4,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }} disabled>←</button>

            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} style={{
                width: 36, height: 36, borderRadius: '50%',
                border: n === 1 ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.10)',
                background: n === 1 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.03)',
                color: 'inherit', cursor: 'pointer',
                fontSize: 14, fontWeight: n === 1 ? 700 : 400,
              }}>{n}</button>
            ))}

            <button style={{
              width: 36, height: 36, borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.10)',
              background: 'rgba(255,255,255,0.03)',
              color: 'inherit', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>→</button>
          </div>
        </div>

        {/* Right Panel */}
        <aside style={{ display: 'grid', gap: 20 }} className="reviews-aside">

          {/* Top Rated */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '16px 18px',
            background: 'rgba(255,255,255,0.03)',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
              marginBottom: 14,
            }}>
              ★ Top Rated
            </div>

            {TOP_RATED.map((r, i) => (
              <Link key={r.slug} href={`/reviews/${r.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', gap: 10, alignItems: 'center',
                  padding: '10px 0',
                  borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
                }} className="top-rated-item">
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'rgba(245,197,66,0.12)',
                    border: '1px solid rgba(245,197,66,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: '#f5c542', flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, lineHeight: 1.3,
                      marginBottom: 2,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {r.title}
                    </div>
                    <StarRating rating={r.rating} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Browse by Category */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '16px 18px',
            background: 'rgba(255,255,255,0.03)',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
              marginBottom: 14,
            }}>
              Browse by Category
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.filter(c => c.key !== 'all').map((c) => (
                <button key={c.key} style={{
                  padding: '6px 12px', borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.10)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'rgba(255,255,255,0.7)',
                  cursor: 'pointer', fontSize: 12,
                }}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

        </aside>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (min-width: 880px) {
          .reviews-layout {
            grid-template-columns: 1fr 280px !important;
          }
        }
        .review-row:hover .review-title {
          text-decoration: underline;
        }
        .top-rated-item:hover > div:last-child > div:first-child {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}