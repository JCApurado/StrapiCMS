import Link from 'next/link';

export const metadata = { title: 'Collections — Hobbyist' };

// Placeholder data (swap for real Strapi data later)
const COLLECTIONS = [
  {
    slug: 'my-gundam-builds',
    title: 'My Gundam Builds',
    username: 'john_doe',
    itemCount: 12,
    commentCount: 5,
    updatedAt: '2026-05-03T00:00:00.000Z',
    previews: [null, null, null, null], // replace with image URLs later
  },
  {
    slug: 'scale-model-inspo',
    title: 'Scale Model Inspo',
    username: 'maria_builds',
    itemCount: 8,
    commentCount: 2,
    updatedAt: '2026-05-02T00:00:00.000Z',
    previews: [null, null, null, null],
  },
  {
    slug: 'keyboard-collection',
    title: 'Keyboard Collection',
    username: 'keeb_lover',
    itemCount: 21,
    commentCount: 9,
    updatedAt: '2026-05-01T00:00:00.000Z',
    previews: [null, null, null, null],
  },
  {
    slug: 'paint-tutorials',
    title: 'Paint Tutorials',
    username: 'artsy_fei',
    itemCount: 6,
    commentCount: 1,
    updatedAt: '2026-04-30T00:00:00.000Z',
    previews: [null, null, null, null],
  },
  {
    slug: 'camera-reviews-saved',
    title: 'Camera Reviews Saved',
    username: 'shutterbug_ph',
    itemCount: 4,
    commentCount: 0,
    updatedAt: '2026-04-29T00:00:00.000Z',
    previews: [null, null, null, null],
  },
  {
    slug: 'hobby-starter-guide',
    title: 'Hobby Starter Guide',
    username: 'newbie_collector',
    itemCount: 9,
    commentCount: 3,
    updatedAt: '2026-04-28T00:00:00.000Z',
    previews: [null, null, null, null],
  },
];

const IS_LOGGED_IN = false; // replace with real auth check

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'today';
  if (days === 1) return '1d ago';
  return `${days}d ago`;
}

function MosaicPreview({ previews = [] }) {
  const colors = [
    'rgba(255,255,255,0.05)',
    'rgba(255,255,255,0.04)',
    'rgba(255,255,255,0.03)',
    'rgba(255,255,255,0.06)',
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1.4fr 1fr',
      gridTemplateRows: '1fr 1fr',
      gap: 3,
      aspectRatio: '4/3',
      borderRadius: '14px 14px 0 0',
      overflow: 'hidden',
      background: 'rgba(0,0,0,0.2)',
    }}>
      {/* Big left cell spans 2 rows */}
      <div style={{
        gridRow: '1 / 3',
        background: previews[0] ? 'transparent' : colors[0],
        overflow: 'hidden',
      }}>
        {previews[0] ? (
          <img src={previews[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[0] }} />
        )}
      </div>

      {/* Top right */}
      <div style={{ background: colors[1], overflow: 'hidden' }}>
        {previews[1] ? (
          <img src={previews[1]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[1] }} />
        )}
      </div>

      {/* Bottom right */}
      <div style={{ background: colors[2], overflow: 'hidden' }}>
        {previews[2] ? (
          <img src={previews[2]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[2] }} />
        )}
      </div>
    </div>
  );
}

export default function CollectionsIndexPage() {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', flexWrap: 'wrap',
        gap: 16, marginBottom: 28,
      }}>
        <div>
          <div className="kicker">Hobbyist</div>
          <h1 style={{ marginTop: 6 }}>Collections</h1>
          <p className="muted">Browse hobby collections curated by the community.</p>
        </div>

        {/* New Collection button — only for logged in users */}
        {IS_LOGGED_IN ? (
          <Link href="/collections/new" className="btn btn--primary" style={{ alignSelf: 'center' }}>
            + New Collection
          </Link>
        ) : (
          <Link href="/login" className="btn btn--secondary" style={{ alignSelf: 'center', fontSize: 14 }}>
            Log in to create a collection
          </Link>
        )}
      </div>

      {/* Search bar */}
      <div style={{ marginBottom: 28 }}>
        <input
          type="search"
          placeholder="Search collections..."
          style={{
            width: '100%', maxWidth: 420,
            padding: '10px 14px',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.10)',
            background: 'rgba(255,255,255,0.04)',
            color: 'inherit',
            fontSize: 14,
          }}
        />
      </div>

      {/* Collections Grid */}
      {COLLECTIONS.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🗂️</div>
          <h3>No collections yet</h3>
          <p className="muted">Be the first to share your hobby collection!</p>
          <div style={{ marginTop: 16 }}>
            <Link className="btn btn--primary" href="/login">Log in to create one</Link>
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gap: 20,
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        }}>
          {COLLECTIONS.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} style={{ textDecoration: 'none' }}>
              <div style={{
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: 16,
                overflow: 'hidden',
                background: 'rgba(255,255,255,0.03)',
                transition: 'background 0.15s',
              }} className="collection-card">

                {/* Mosaic preview */}
                <MosaicPreview previews={c.previews} />

                {/* Card footer */}
                <div style={{ padding: '12px 14px' }}>
                  <div style={{
                    fontWeight: 700, fontSize: 15,
                    letterSpacing: '-0.01em', marginBottom: 6,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {c.title}
                  </div>
                  <div style={{
                    fontSize: 12, color: 'rgba(255,255,255,0.45)',
                    display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
                  }}>
                    <span>By <span style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{c.username}</span></span>
                    <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                    <span>{c.itemCount} items</span>
                    <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                    <span>💬 {c.commentCount}</span>
                    <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                    <span>{timeAgo(c.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        .collection-card:hover {
          background: rgba(255,255,255,0.06) !important;
        }
      `}</style>
    </main>
  );
}