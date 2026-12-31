import type { Metadata, Viewport } from 'next';
import { Funnel_Display, Funnel_Sans } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { person, siteUrl } from '@/lib/content';
import './globals.css';

const display = Funnel_Display({ subsets: ['latin'], variable: '--font-display' });
const sans = Funnel_Sans({ subsets: ['latin'], variable: '--font-sans' });

const description =
  'Eleas Kanchon is a product engineer with 7+ years of experience, building web products from the business problem to production. Creator of Scanflaw and PlugiLyzer.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Eleas Kanchon, product engineer', template: '%s | Eleas Kanchon' },
  description,
  openGraph: { type: 'website', siteName: person.name, title: 'Eleas Kanchon, product engineer', description },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { colorScheme: 'light dark' };

// Runs before the first paint, so the page never flashes the wrong theme.
const themeScript = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}
var q=matchMedia('(prefers-color-scheme: dark)');
document.documentElement.dataset.theme=t==='dark'||t==='light'?t:q.matches?'dark':'light'})()`;

const nav = [
  ['Work', '/#work'],
  ['Process', '/#process'],
  ['Experience', '/#experience'],
  ['Skills', '/#skills'],
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <Link className="logo" href="/">Eleas Kanchon</Link>
          <nav aria-label="Main">
            {nav.map(([label, href]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
          <ThemeToggle />
          <Link className="button button-small" href="/#contact">Contact</Link>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>{person.name}, {person.location}</p>
          <p>
            <a href={person.github}>GitHub</a>
            <a href={person.linkedin}>LinkedIn</a>
            <a href={person.cv} download>CV</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
