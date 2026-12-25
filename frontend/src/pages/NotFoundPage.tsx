import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';

export function NotFoundPage() {
  useDocumentTitle('404 Page Not Found — Maharob Hossain');

  return (
    <PublicLayout>
      <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-[#09090B] px-4 pt-20">
        <ThreeSceneCanvas showMesh className="opacity-65" />
        <div className="relative z-10 max-w-lg text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ff5a1f]">
            Error 404
          </p>
          <h1 className="font-display-hero mt-3 text-white">Page Not Found</h1>
          <p className="mt-4 text-base text-neutral-400">
            The page you are looking for does not exist or may have been moved.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
