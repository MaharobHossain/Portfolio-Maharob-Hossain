import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';
import { ContactSection } from '../sections/ContactSection';

export function ContactPage() {
  useDocumentTitle('Contact — Maharob Hossain');

  return (
    <PublicLayout>
      <div className="relative overflow-hidden bg-[#09090B] pb-16 pt-24 sm:pt-28">
        <ThreeSceneCanvas showMesh className="opacity-50" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
        <div className="relative z-10">
          <ContactSection />
        </div>
      </div>
    </PublicLayout>
  );
}
