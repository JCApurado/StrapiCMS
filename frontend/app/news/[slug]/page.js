import Link from 'next/link';

export const metadata = { title: 'Article — Hobbyist' };

// Placeholder data (swap for real Strapi data later)
const ARTICLE = {
  slug: 'top-10-gundam-tools',
  title: 'Top 10 Must-Have Tools for Gundam Model Builders',
  excerpt: 'From nippers to panel liners — these are the tools every builder swears by.',
  category: 'Guides',
  author: 'Admin',
  publishedAt: '2026-05-03T00:00:00.000Z',
  readTime: '8 min read',
  coverImage: null,
  body: `
    Whether you're just starting out or you've been building for years, having the right tools makes all the difference. In this guide, we break down the 10 essential tools every Gundam builder should own — and why each one earns its place on your workbench.

    1. Side Cutters / Nippers

    The most important tool in your kit. A good pair of nippers lets you remove parts from the runner cleanly without stressing the plastic. Look for a thin-blade nipper for the cleanest cuts. Tamiya and God Hand are the gold standard brands.

    2. Panel Line Markers

    Panel lining is what separates a basic build from a polished one. Gundam Markers in gray, black, and brown cover most situations. Apply them into the recessed lines and wipe away the excess with a cotton swab.

    3. Sanding Sticks

    After cutting from the runner, you'll almost always have a small nub left behind. A set of sanding sticks in various grits (400 to 2000) lets you smooth these out without scratching the surrounding surface.

    4. Fine-Tip Tweezers

    Small parts, decals, and stickers are nearly impossible to handle with fingers alone. A pair of fine-tip tweezers gives you the precision you need without leaving fingerprints all over your freshly painted parts.

    5. Hobby Knife / Scalpel

    For cleaning up mold lines, trimming excess plastic, and cutting masking tape, a hobby knife is indispensable. Keep extra blades on hand — a sharp blade is a safe blade.

    6. Primer

    Before painting, always prime your parts. Tamiya Fine Surface Primer is the community favorite. It reveals surface imperfections before you paint, helps paint adhere better, and gives you a consistent base color.

    7. Top Coat

    A matte, satin, or gloss top coat seals everything in and protects your work. It also unifies the sheen across painted and unpainted parts. Mr. Super Clear is widely regarded as the best option available.

    8. Masking Tape

    For clean paint separation between colors, masking tape is essential. Tamiya masking tape is thin, flexible, and leaves no residue. It conforms to curved surfaces far better than regular tape.

    9. Paint Mixing Palette

    If you're mixing custom colors or thinning paint, a paint palette keeps things organized. Ceramic palettes are easy to clean and don't react with solvent-based paints.

    10. Good Lighting

    None of the above matters if you can't see what you're doing. A daylight LED lamp with a high CRI rating shows colors accurately and reduces eye strain during long building sessions.
  `,
};

const RELATED = [
  {
    slug: 'weathering-techniques',
    title: 'Weathering Techniques That Actually Look Realistic',
    category: 'Techniques',
    publishedAt: '2026-05-01T00:00:00.000Z',
    readTime: '6 min read',
    coverImage: null,
  },
  {
    slug: 'scale-model-inspo',
    title: 'Where to Find Scale Model Inspiration Online',
    category: 'Community',
    publishedAt: '2026-04-28T00:00:00.000Z',
    readTime: '4 min read',
    coverImage: null,
  },
  {
    slug: 'paint-primer-guide',
    title: 'The Complete Beginner\'s Guide to Priming',
    category: 'Guides',
    publishedAt: '2026-04-25T00:00:00.000Z',
    readTime: '7 min read',
    coverImage: null,
  },
];

const IS_LOGGED_IN = false; // replace with real auth check later

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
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

// Renders plain body text — replace with a rich text renderer later (e.g. react-markdown)
function ArticleBody({ body }) {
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

export default function ArticleDetailPage({ params }) {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Back link */}
      <Link href="/news" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32,
      }}>
        ← Back to News
      </Link>

      {/* Two-column layout */}
      <div style={{
        display: 'grid',
        gap: 40,
        gridTemplateColumns: '1fr',
        alignItems: 'start',
      }} className="article-layout">

        {/* Main Content */}
        <article style={{ minWidth: 0 }}>

          {/* Category + meta */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            marginBottom: 16, flexWrap: 'wrap',
          }}>
            <span style={{
              padding: '3px 10px', borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.12)',
              background: 'rgba(255,255,255,0.05)',
              fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.6)',
            }}>
              {ARTICLE.category}
            </span>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
              {formatDate(ARTICLE.publishedAt)} · {ARTICLE.readTime}
            </span>
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(24px, 3.5vw, 36px)',
            letterSpacing: '-0.02em', lineHeight: 1.2,
            marginBottom: 16,
          }}>
            {ARTICLE.title}
          </h1>

          {/* Excerpt */}
          <p style={{
            fontSize: 18, color: 'rgba(255,255,255,0.55)',
            lineHeight: 1.6, marginBottom: 28,
            borderLeft: '3px solid rgba(255,255,255,0.15)',
            paddingLeft: 16,
          }}>
            {ARTICLE.excerpt}
          </p>

          {/* Author row */}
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
            }}>
              A
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Admin</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Hobbyist Editorial Team</div>
            </div>

            {/* Save to collection */}
            {IS_LOGGED_IN ? (
              <button style={{
                marginLeft: 'auto', padding: '7px 14px',
                borderRadius: 999, border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 13,
              }}>
                🔖 Save to Collection
              </button>
            ) : (
              <Link href="/login" style={{
                marginLeft: 'auto', padding: '7px 14px',
                borderRadius: 999, border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.5)', fontSize: 13, textDecoration: 'none',
              }}>
                🔖 Save to Collection
              </Link>
            )}
          </div>

          {/* Cover image */}
          <div style={{
            aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden',
            background: 'rgba(0,0,0,0.25)', marginBottom: 36,
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            {ARTICLE.coverImage ? (
              <img src={ARTICLE.coverImage} alt={ARTICLE.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <PlaceholderImage />
            )}
          </div>

          {/* Article body */}
          <ArticleBody body={ARTICLE.body} />

          {/* Tags / bottom nav */}
          <div style={{
            marginTop: 48, paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <Link href="/news" style={{
              fontSize: 13, color: 'rgba(255,255,255,0.45)',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              ← Back to News
            </Link>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
              {ARTICLE.category} · {ARTICLE.readTime}
            </span>
          </div>
        </article>

        {/* Sidebar */}
        <aside style={{ display: 'grid', gap: 20 }} className="article-sidebar">

          {/* Related articles */}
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
              Related Articles
            </div>

            {RELATED.map((a, i) => (
              <Link key={a.slug} href={`/news/${a.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  padding: '12px 0',
                  borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
                }} className="related-item">
                  {/* Thumbnail */}
                  <div style={{
                    width: 56, height: 42, borderRadius: 8, overflow: 'hidden',
                    background: 'rgba(0,0,0,0.25)', flexShrink: 0,
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}>
                    {a.coverImage ? (
                      <img src={a.coverImage} alt={a.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <PlaceholderImage style={{ fontSize: 9 }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, lineHeight: 1.35,
                      marginBottom: 4,
                      display: '-webkit-box', WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }} className="related-title">
                      {a.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                      {a.category} · {a.readTime}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Save to collection CTA */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '18px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔖</div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Save this article</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>
              Add it to one of your collections to read later.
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
          .article-layout {
            grid-template-columns: 1fr 280px !important;
          }
        }
        .related-item:hover .related-title {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}