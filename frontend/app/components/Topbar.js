'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

const TYPE_OPTIONS = [
  { key: 'news', label: 'News' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'collections', label: 'Collections' },
];

const SORT_OPTIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
];

function IconSearch(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function IconUser(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function IconMenu(props) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function IconClose(props) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export default function Topbar({
  isAuthed = false,
  brandLabel = 'Hobbyist',
  brandHref = '/',
  brandIsExternal = false,
  brandImageUrl = null,
  brandTagline = 'News • Reviews • Collections',
  navItems = null,
}) {
  const router = useRouter();
  const pathname = usePathname();

  const menuRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const [open, setOpen] = useState(false);           // search menu
  const [mobileOpen, setMobileOpen] = useState(false); // hamburger menu

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('relevance');
  const [types, setTypes] = useState(TYPE_OPTIONS.map((t) => t.key));

  const typesSet = useMemo(() => new Set(types), [types]);

  // Close search menu on outside click / Escape
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) { if (e.key === 'Escape') setOpen(false); }
    function onMouseDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [open]);

  // Close mobile menu on outside click / Escape
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e) { if (e.key === 'Escape') setMobileOpen(false); }
    function onMouseDown(e) {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) setMobileOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [mobileOpen]);

  // Close both menus on navigation
  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  function toggleType(key) {
    setTypes((prev) => {
      const set = new Set(prev);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      const next = Array.from(set);
      return next.length ? next : prev;
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (sort && sort !== 'relevance') params.set('sort', sort);
    const normalizedTypes = types.length ? types : TYPE_OPTIONS.map((t) => t.key);
    params.set('types', normalizedTypes.join(','));
    router.push(`/search?${params.toString()}`);
    setOpen(false);
    setMobileOpen(false);
  }

  function onClear() {
    setQuery('');
    setSort('relevance');
    setTypes(TYPE_OPTIONS.map((t) => t.key));
  }

  function NavItem({ item }) {
    if (!item?.href || !item?.label) return null;
    if (item.isExternal) {
      return <a href={item.href} target="_blank" rel="noreferrer">{item.label}</a>;
    }
    return <Link href={item.href}>{item.label}</Link>;
  }

  function Brand() {
    const inner = (
      <>
        {brandImageUrl ? (
          <img alt={brandLabel || ''} src={brandImageUrl} className="brand__logo" />
        ) : null}
        <span>{brandLabel}</span>
      </>
    );
    if (brandIsExternal) {
      return <a href={brandHref} className="brand__title brand__link" target="_blank" rel="noreferrer">{inner}</a>;
    }
    return <Link href={brandHref} className="brand__title brand__link">{inner}</Link>;
  }

  const navLinks = navItems?.length ? navItems : [
    { href: '/news', label: 'News' },
    { href: '/reviews', label: 'Reviews' },
    { href: '/collections', label: 'Collections' },
  ];

  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          {/* Brand */}
          <div className="brand">
            <Brand />
            <span className="brand__tagline">{brandTagline}</span>
          </div>

          {/* Desktop nav */}
          <nav className="nav topbar__desktopNav" aria-label="Primary">
            {navLinks.map((item) => (
              <NavItem key={`${item.href}-${item.label}`} item={item} />
            ))}

            {isAuthed ? (
              <Link href="/account" className="nav__iconButton" aria-label="Account">
                <IconUser />
              </Link>
            ) : (
              <>
                <Link href="/login">Login</Link>
                <Link href="/register">Sign up</Link>
              </>
            )}

            <button
              type="button"
              className="nav__iconButton"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="search-menu"
              aria-label="Search"
            >
              <IconSearch />
            </button>
          </nav>

          {/* Mobile right side: search icon + hamburger */}
          <div className="topbar__mobileActions">
            <button
              type="button"
              className="nav__iconButton"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="Search"
            >
              <IconSearch />
            </button>
            <button
              type="button"
              className="nav__iconButton"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>

        {/* Search dropdown (shared desktop + mobile) */}
        {open && (
          <div className="searchMenu" id="search-menu">
            <div className="container searchMenu__inner" ref={menuRef}>
              <form className="searchMenu__form" onSubmit={onSubmit}>
                <label className="searchMenu__label">
                  <span className="searchMenu__labelText">Search</span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search news, reviews, collections…"
                    autoFocus
                  />
                </label>

                <div className="searchMenu__row">
                  <label className="searchMenu__label">
                    <span className="searchMenu__labelText">Sort</span>
                    <select value={sort} onChange={(e) => setSort(e.target.value)}>
                      {SORT_OPTIONS.map((s) => (
                        <option key={s.key} value={s.key}>{s.label}</option>
                      ))}
                    </select>
                  </label>

                  <div className="searchMenu__filters" aria-label="Filters">
                    <div className="searchMenu__labelText">Filters</div>
                    <div className="chips">
                      {TYPE_OPTIONS.map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          className={typesSet.has(t.key) ? 'chip chip--active' : 'chip'}
                          onClick={() => toggleType(t.key)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="searchMenu__actions">
                  <button type="button" className="btn btn--secondary" onClick={onClear}>Clear</button>
                  <button type="submit" className="btn btn--primary">Search</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="mobileNav__backdrop"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          {/* Drawer */}
          <nav
            className="mobileNav"
            ref={mobileMenuRef}
            aria-label="Mobile navigation"
          >
            <div className="mobileNav__header">
              <span className="brand__title" style={{ fontSize: 18 }}>{brandLabel}</span>
              <button
                type="button"
                className="nav__iconButton"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <IconClose />
              </button>
            </div>

            <div className="mobileNav__links">
              {navLinks.map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  className="mobileNav__link"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mobileNav__divider" />

            <div className="mobileNav__auth">
              {isAuthed ? (
                <Link href="/account" className="btn btn--primary mobileNav__authBtn" onClick={() => setMobileOpen(false)}>
                  <IconUser />
                  My Account
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn btn--secondary mobileNav__authBtn" onClick={() => setMobileOpen(false)}>
                    Login
                  </Link>
                  <Link href="/register" className="btn btn--primary mobileNav__authBtn" onClick={() => setMobileOpen(false)}>
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </>
      )}
    </>
  );
}