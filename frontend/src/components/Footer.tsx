import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SocialLinksRow } from './ui/SocialLinksRow';

const USEFUL_LINKS = [
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const POLICY_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Service', to: '/terms-of-service' },
  { label: 'Copyright Reserved', to: '/copyright' },
];

export function Footer() {
  const copyrightYear = Math.max(2027, new Date().getFullYear());

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#24242b] bg-[#09090B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-b border-[#24242b] pb-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-12">
          <div className="col-span-2 sm:col-span-1 lg:col-span-4">
            <Link to="/" className="inline-block font-display text-4xl tracking-tight text-white sm:text-5xl">
              Maharob Hossain
            </Link>
            <p className="mt-2 text-sm font-medium text-neutral-300">
              Full-Stack Developer &amp; Shopify Expert
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
              Engineering modern React, Next.js, Django, and custom Shopify web solutions with clean
              architecture and thoughtful user experiences.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#26262C] bg-[#141418] px-3.5 py-1.5 text-xs text-neutral-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Available for work, freelance projects &amp; opportunities</span>
            </div>
          </div>

          <div className="col-span-1 min-w-0 lg:col-span-2">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]">
              Useful Links
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {USEFUL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-neutral-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-1 min-w-0 lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]">
              Policies
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {POLICY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-neutral-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]">
              Follow Us On
            </p>
            <p className="mt-3 text-sm text-neutral-400">Connect with me</p>
            <SocialLinksRow accent="orange" className="mt-4" />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400">
            <span>&copy; {copyrightYear} Maharob Hossain. All rights reserved.</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-full border border-[#26262C] bg-[#141418] px-4 py-2 text-xs font-medium text-neutral-300 transition-colors hover:border-[#ff5a1f] hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
