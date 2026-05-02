import './globals.css';
import Link from 'next/link';
import Topbar from './components/Topbar';
import { getJwtFromCookies } from '../lib/server-auth';
import { getGlobalContent, mapLinks, mapLogo } from '../lib/cms';

export const metadata = {
  title: 'Hobbyist News & Reviews',
  description: 'News, reviews, and hobby collections (toys, gundam, anime figures).'
};

export default async function RootLayout({ children }) {
  const jwt = await getJwtFromCookies();
  const isAuthed = Boolean(jwt);

  const globalContent = await getGlobalContent();
  const headerLogo = mapLogo(globalContent?.header?.logo);
  const headerNavItems = mapLinks(globalContent?.header?.navItems);
  const footerLogo = mapLogo(globalContent?.footer?.logo);
  const footerNavItems = mapLinks(globalContent?.footer?.navItems);
  const footerText = globalContent?.footer?.text || null;
  const siteDescription = globalContent?.description || null;

  return (
    <html lang="en">
      <body>
        <Topbar
          isAuthed={isAuthed}
          brandLabel={headerLogo?.label || globalContent?.title || 'Hobbyist'}
          brandHref={headerLogo?.href || '/'}
          brandIsExternal={Boolean(headerLogo?.isExternal)}
          brandImageUrl={headerLogo?.imageUrl || null}
          brandTagline={siteDescription || 'News • Reviews • Collections'}
          navItems={headerNavItems}
        />

        <div className="container">
          <div className="site">
            <div className="content">{children}</div>
          </div>
        </div>

        <footer className="footer">
          <div className="container footer__inner">
            <div className="footer__grid">
              <div className="footer__brand">
                <div className="footer__brandTitle">
                  {footerLogo?.href ? (
                    footerLogo.isExternal ? (
                      <a href={footerLogo.href} className="brand__title footer__brandLink" target="_blank" rel="noreferrer">
                        {footerLogo.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img alt={footerLogo.label || ''} src={footerLogo.imageUrl} className="footer__logo" />
                        ) : null}
                        <span>{footerLogo.label || globalContent?.title || 'Hobbyist'}</span>
                      </a>
                    ) : (
                      <Link href={footerLogo.href} className="brand__title footer__brandLink">
                        {footerLogo.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img alt={footerLogo.label || ''} src={footerLogo.imageUrl} className="footer__logo" />
                        ) : null}
                        <span>{footerLogo.label || globalContent?.title || 'Hobbyist'}</span>
                      </Link>
                    )
                  ) : (
                    <Link href="/" className="brand__title">{globalContent?.title || 'Hobbyist'}</Link>
                  )}
                </div>
                <p className="muted">{siteDescription || 'News, reviews, and hobby collections made for builders and collectors.'}</p>
              </div>

              <div className="footer__links">
                <div className="footer__heading">Quick Links</div>
                <div className="footer__linkList">
                  {(footerNavItems.length ? footerNavItems : [
                    { href: '/', label: 'Home', isExternal: false },
                    { href: '/news', label: 'News', isExternal: false },
                    { href: '/reviews', label: 'Reviews', isExternal: false },
                    { href: '/collections', label: 'Collections', isExternal: false },
                  ]).map((l) => (
                    l.isExternal ? (
                      <a key={`${l.href}-${l.label}`} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
                    ) : (
                      <Link key={`${l.href}-${l.label}`} href={l.href}>{l.label}</Link>
                    )
                  ))}
                </div>
              </div>
            </div>

            <div className="footer__divider" />

            <div className="footer__bottom">
              <div className="muted">{footerText || `© ${new Date().getFullYear()} ${globalContent?.title || 'Hobbyist'}. All rights reserved.`}</div>
              <div className="muted footer__made">
                <span className="footer__dot" aria-hidden="true">•</span>
                Made with love
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
