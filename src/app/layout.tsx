import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Shell';
import { site } from '@/lib/content';
import 'katex/dist/katex.min.css';
import './globals.css';
import './reader.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — AI, systems & inquiry`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, images: ['/images/profile_images/srimouli-outdoors-bust.jpg'] },
  twitter: { card: 'summary' },
  alternates: { types: { 'application/atom+xml': '/feed.xml', 'text/plain': '/llms.txt' } },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="icon" href="/legacy/monogram.svg" type="image/svg+xml" /><meta name="theme-color" content="#f5f5f1" /></head><body><a className="skip-link" href="#main">Skip to content</a><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /></body></html>;
}
