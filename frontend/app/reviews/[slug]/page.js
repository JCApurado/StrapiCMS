import Link from 'next/link';

export const metadata = { title: 'Review — Hobbyist' };

// Placeholder data (swap for real Strapi data later)
const REVIEW = {
  slug: 'tamiya-fine-primer-review',
  title: 'Tamiya Fine Surface Primer: The Gold Standard for Model Prep',
  productName: 'Tamiya Fine Surface Primer',
  category: 'Paints',
  author: 'Admin',
  publishedAt: '2026-05-03T00:00:00.000Z',
  rating: 10,
  outOf: 10,
  summary: 'After testing dozens of primers across plastic, resin, and metal kits, Tamiya\'s Fine Surface Primer continues to be the one product every modeler should have on their shelf.',
  coverImage: null,
  pros: [
    'Extremely fine particle size — reveals even the smallest surface flaws',
    'Available in gray, white, and light gray shades',
    'Dries fast and sands easily',
    'Compatible with lacquer, enamel, and acrylic paints',
  ],
  cons: [
    'Pricier than competing brands',
    'Aerosol only — no brush-on version',
    'Strong fumes — requires good ventilation',
  ],
  verdict: 'Tamiya Fine Surface Primer is the safest choice for any modeler regardless of experience level. Yes, it costs more than budget alternatives — but it performs consistently, every single time. If you\'re serious about your builds, this belongs in your kit.',
  body: `
    Priming is one of those steps that beginners often skip and experienced builders never do. It reveals surface defects before you paint, ensures consistent paint adhesion, and gives you a neutral base to work from. The question isn't whether to prime — it's which primer to use.

    What Makes It Stand Out

    Tamiya's Fine Surface Primer has been a community staple for over a decade, and for good reason. The formula is engineered for plastic models specifically, which means it doesn't react with styrene or resin the way some cheaper aerosols can. The particle size is remarkably fine, which means it doesn't obscure surface detail even on highly detailed parts.

    Application

    Application is straightforward. Shake well, hold about 25–30cm from the part, and apply in light, even coats. Two thin coats are better than one heavy one. The primer typically dries to the touch within 20–30 minutes and is ready for paint within an hour in warm conditions.

    Surface Reveal

    This is where Tamiya really earns its reputation. Under good lighting after priming, you'll see every scratch, every seam, every nub mark you missed. That might sound like a bad thing — but it's exactly what you want. Better to fix it now than after you've painted.

    Compatibility

    We tested it under Vallejo acrylics, Mr. Color lacquers, and Citadel contrast paints. In all cases, adhesion was excellent. No lifting, no crazing, no reaction. It's as close to a universal primer as you're going to find in this hobby.

    Final Thoughts

    If you're just starting out, buy this. If you've been using a cheaper alternative and wondering why your paint adhesion is inconsistent, try this. It won't fix bad technique, but it will eliminate one variable from your workflow — and in this hobby, that matters.
  `,
};

const RELATED = [
  {
    slug: 'mr-super-clear-review',
    title: 'Mr. Super Clear: The Best Top Coat for Scale Models?',
    productName: 'Mr. Super Clear',
    rating: 9,
    outOf: 10,
    coverImage: null,
  },
  {
    slug: 'citadel-layer-paints-review',
    title: 'Citadel Layer Paints: Consistent Coverage, Every Time',
    productName: 'Citadel Layer Paint Set',
    rating: 9,
    outOf: 10,
    coverImage: null,
  },
];

const IS_LOGGED_IN = false; // replace with real auth check later

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function StarRating({ rating, outOf = 10, large = false }) {
  const stars = 5;
  const filled = Math.round((rating / outOf) * stars);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: '#f5c542', fontSize: large ? 22 : 14, letterSpacing: 2 }}>
        {'★'.repeat(filled)}
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>{'★'.repeat(stars - filled)}</span>
      </span>
      <span style={{
        fontSize: large ? 16 : 12,
        color: 'rgba(255,255,255,0.5)', marginLeft: 2, fontWeight: large ? 700 : 400,
      }}>
        {rating}/{outOf}
      </span>
    </span>
  );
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

function ReviewBody({ body }) {
  const paragraphs = body.trim().split('\n').filter(l => l.trim() !== '');
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {paragraphs.map((line, i) => {
        if (line.startsWith('## ')) {
          return (
            <h3 key={i} style={{
              fontSize: 18, fontWeight: 700, marginTop: 8,
              letterSpacing: '-0.01em', color: 'rgba(255,255,255,0.92)',
            }}>
              {line.replace('## ', '')}
            </h3>
          );
        }
        return (
          <p key={i} style={{
            fontSize: 16, lineHeight: 1.75,
            color: 'rgba(255,255,255,0.72)', margin: 0,
          }}>
            {line}
          </p>
        );
      })}
    </div>
  );
}

export default function ReviewDetailPage({ params }) {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Back link */}
      <Link href="/reviews" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32,
      }}>
        ← Back to Reviews
      </Link>

      {/* Two-column layout */}
      <div style={{
        display: 'grid', gap: 40,
        gridTemplateColumns: '1fr', alignItems: 'start',
      }} className="review-layout">

        {/* Main Content */}
        <article style={{ minWidth: 0 }}>

          {/* Category badge */}
          <div style={{ marginBottom: 16 }}>
            <span style={{
              padding: '3px 10px', borderRadius: 999,
              border: '1px solid rgba(245,197,66,0.3)',
              background: 'rgba(245,197,66,0.08)',
              fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: '#f5c542',
            }}>
              ★ {REVIEW.category} Review
            </span>
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(24px, 3.5vw, 36px)',
            letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 12,
          }}>
            {REVIEW.title}
          </h1>

          {/* Product name + date */}
          <div style={{
            fontSize: 13, color: 'rgba(255,255,255,0.4)',
            marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap',
          }}>
            <span>Product: <span style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>{REVIEW.productName}</span></span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
            <span>{formatDate(REVIEW.publishedAt)}</span>
          </div>

          {/* Rating + summary card */}
          <div style={{
            border: '1px solid rgba(245,197,66,0.2)',
            borderRadius: 16, padding: '20px 22px',
            background: 'rgba(245,197,66,0.04)',
            marginBottom: 28,
            display: 'grid', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <StarRating rating={REVIEW.rating} outOf={REVIEW.outOf} large />
              <div style={{
                fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em',
                color: '#f5c542',
              }}>
                {REVIEW.rating}<span style={{ fontSize: 18, color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>/{REVIEW.outOf}</span>
              </div>
            </div>
            <p style={{
              fontSize: 15, color: 'rgba(255,255,255,0.65)',
              lineHeight: 1.6, margin: 0,
              borderLeft: '3px solid rgba(245,197,66,0.3)',
              paddingLeft: 14,
            }}>
              {REVIEW.summary}
            </p>
          </div>

          {/* Author + save row */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 0',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 32,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, color: 'rgba(255,255,255,0.7)',
            }}>A</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Admin</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Hobbyist Editorial Team</div>
            </div>
            {IS_LOGGED_IN ? (
              <button style={{
                marginLeft: 'auto', padding: '7px 14px', borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 13,
              }}>🔖 Save to Collection</button>
            ) : (
              <Link href="/login" style={{
                marginLeft: 'auto', padding: '7px 14px', borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.5)', fontSize: 13, textDecoration: 'none',
              }}>🔖 Save to Collection</Link>
            )}
          </div>

          {/* Cover image */}
          <div style={{
            aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden',
            background: 'rgba(0,0,0,0.25)', marginBottom: 36,
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            {REVIEW.coverImage ? (
              <img src={REVIEW.coverImage} alt={REVIEW.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : <PlaceholderImage />}
          </div>

          {/* Body */}
          <ReviewBody body={REVIEW.body} />

          {/* Pros & Cons */}
          <div style={{
            display: 'grid', gap: 16, marginTop: 40,
            gridTemplateColumns: '1fr 1fr',
          }} className="pros-cons">
            {/* Pros */}
            <div style={{
              border: '1px solid rgba(100,220,100,0.2)',
              borderRadius: 14, padding: '16px 18px',
              background: 'rgba(100,220,100,0.04)',
            }}>
              <div style={{
                fontSize: 12, fontWeight: 700, letterSpacing: '0.10em',
                textTransform: 'uppercase', color: 'rgba(100,220,100,0.7)',
                marginBottom: 12,
              }}>✓ Pros</div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                {REVIEW.pros.map((p, i) => (
                  <li key={i} style={{
                    fontSize: 14, color: 'rgba(255,255,255,0.65)',
                    lineHeight: 1.5, display: 'flex', gap: 8,
                  }}>
                    <span style={{ color: 'rgba(100,220,100,0.7)', flexShrink: 0 }}>+</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            {/* Cons */}
            <div style={{
              border: '1px solid rgba(220,100,100,0.2)',
              borderRadius: 14, padding: '16px 18px',
              background: 'rgba(220,100,100,0.04)',
            }}>
              <div style={{
                fontSize: 12, fontWeight: 700, letterSpacing: '0.10em',
                textTransform: 'uppercase', color: 'rgba(220,100,100,0.7)',
                marginBottom: 12,
              }}>✗ Cons</div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                {REVIEW.cons.map((c, i) => (
                  <li key={i} style={{
                    fontSize: 14, color: 'rgba(255,255,255,0.65)',
                    lineHeight: 1.5, display: 'flex', gap: 8,
                  }}>
                    <span style={{ color: 'rgba(220,100,100,0.7)', flexShrink: 0 }}>−</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Verdict */}
          <div style={{
            marginTop: 28, padding: '20px 22px',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 16, background: 'rgba(255,255,255,0.04)',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
              marginBottom: 10,
            }}>Verdict</div>
            <p style={{
              fontSize: 15, lineHeight: 1.7,
              color: 'rgba(255,255,255,0.75)', margin: 0, fontStyle: 'italic',
            }}>
              "{REVIEW.verdict}"
            </p>
          </div>

          {/* Bottom nav */}
          <div style={{
            marginTop: 48, paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <Link href="/reviews" style={{
              fontSize: 13, color: 'rgba(255,255,255,0.45)',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>← Back to Reviews</Link>
            <StarRating rating={REVIEW.rating} outOf={REVIEW.outOf} />
          </div>
        </article>

        {/* Sidebar */}
        <aside style={{ display: 'grid', gap: 20 }} className="review-sidebar">

          {/* Score card */}
          <div style={{
            border: '1px solid rgba(245,197,66,0.2)',
            borderRadius: 16, padding: '20px',
            background: 'rgba(245,197,66,0.04)',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
              marginBottom: 12,
            }}>Overall Score</div>
            <div style={{
              fontSize: 56, fontWeight: 800, letterSpacing: '-0.04em',
              color: '#f5c542', lineHeight: 1,
            }}>
              {REVIEW.rating}
              <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.25)', fontWeight: 400 }}>/{REVIEW.outOf}</span>
            </div>
            <StarRating rating={REVIEW.rating} outOf={REVIEW.outOf} large />
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 8 }}>
              {REVIEW.productName}
            </div>
          </div>

          {/* More reviews */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '16px 18px',
            background: 'rgba(255,255,255,0.03)',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
              marginBottom: 14,
            }}>More Reviews</div>

            {RELATED.map((r, i) => (
              <Link key={r.slug} href={`/reviews/${r.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: '12px 0',
                  borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
                }} className="related-review">
                  <div style={{
                    fontSize: 13, fontWeight: 600, lineHeight: 1.35,
                    marginBottom: 6,
                  }} className="related-review-title">
                    {r.title}
                  </div>
                  <StarRating rating={r.rating} outOf={r.outOf} />
                </div>
              </Link>
            ))}
          </div>

          {/* Save CTA */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '18px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔖</div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Save this review</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>
              Add it to one of your collections.
            </p>
            <Link href={IS_LOGGED_IN ? '#' : '/login'}
              className="btn btn--primary"
              style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
              {IS_LOGGED_IN ? 'Save to Collection' : 'Log in to Save'}
            </Link>
          </div>
        </aside>
      </div>

      <style>{`
        @media (min-width: 880px) {
          .review-layout { grid-template-columns: 1fr 280px !important; }
          .pros-cons { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 879px) {
          .pros-cons { grid-template-columns: 1fr !important; }
        }
        .related-review:hover .related-review-title { text-decoration: underline; }
      `}</style>
    </main>
  );
}