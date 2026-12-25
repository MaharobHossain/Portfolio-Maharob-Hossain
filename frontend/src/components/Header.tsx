import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { uploadService } from '../services/uploadService';
import { ResumeDocument } from '../types';
import { cn } from '../utils/cn';
import { SocialLinksRow } from './ui/SocialLinksRow';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resume, setResume] = useState<ResumeDocument | null>(null);
  const [cvNotice, setCvNotice] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    const loadCv = async () => {
      try {
        const data = await uploadService.getResume();
        if (active) {
          setResume(data);
        }
      } catch {
        // Ignore silent fetch errors in header
      }
    };
    void loadCv();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleEmptyCvClick = () => {
    setCvNotice(true);
    window.setTimeout(() => setCvNotice(false), 2600);
  };

  const hasCv = Boolean(resume?.has_cv && resume.file_url);
  const downloadUrl = uploadService.getResumeDownloadUrl();

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-[#24242b] bg-[#09090B]/85 backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#09090B]/75 to-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[74px] lg:px-8">
        <Link to="/" className="group shrink-0 focus-visible:outline-none">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-[#ff5a1f] transition-colors group-hover:text-white sm:text-base">
            MAHAROB HOSSAIN
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors xl:px-4',
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-neutral-300 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative flex shrink-0 items-center gap-3">
          <SocialLinksRow compact accent="orange" className="hidden md:flex" />

          {hasCv ? (
            <a
              href={downloadUrl}
              download={resume?.original_filename || true}
              className="hidden items-center gap-2 rounded-full bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white hover:text-[#09090B] sm:inline-flex"
            >
              <span>Download CV</span>
              <Download className="h-4 w-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleEmptyCvClick}
              title="CV can be uploaded from the Admin Dashboard"
              className="hidden items-center gap-2 rounded-full bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white hover:text-[#09090B] sm:inline-flex"
            >
              <span>Download CV</span>
              <Download className="h-4 w-4" />
            </button>
          )}

          {cvNotice && !hasCv && (
            <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-[#26262C] bg-[#141418] px-3.5 py-2 text-xs text-neutral-200 shadow-xl">
              CV has not been uploaded from the Admin Dashboard yet.
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#26262C] bg-[#141418]/90 text-white transition-colors hover:border-[#ff5a1f] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: 'easeInOut' }}
            className="overflow-hidden border-b border-[#24242b] bg-[#09090B]/95 backdrop-blur-xl lg:hidden"
          >
            <nav
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors',
                      isActive
                        ? 'bg-white/10 text-[#ff5a1f]'
                        : 'text-neutral-200 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-50" />
                </NavLink>
              ))}
              <div className="mt-2 border-t border-[#24242b] pt-3">
                <SocialLinksRow accent="orange" className="justify-center" />
              </div>
              {hasCv ? (
                <a
                  href={downloadUrl}
                  download={resume?.original_filename || true}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff5a1f] text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <span>Download CV</span>
                  <Download className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleEmptyCvClick}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff5a1f] text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <span>Download CV</span>
                  <Download className="h-4 w-4" />
                </button>
              )}
              {cvNotice && !hasCv && (
                <p className="mt-2 text-center text-xs text-neutral-400">
                  CV has not been uploaded from the Admin Dashboard yet.
                </p>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
