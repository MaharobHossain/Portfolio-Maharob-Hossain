import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ServiceItem } from '../types';
import { Modal } from './ui/Modal';
import { ServiceVisual } from './ui/ServiceIcon';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onInquire: () => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onInquire,
}: ServiceDetailModalProps) {
  return (
    <Modal
      isOpen={Boolean(service)}
      onClose={onClose}
      title={service?.title}
      maxWidthClass="max-w-xl"
      dark
    >
      {service && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
              <ServiceVisual iconOrImage={service.icon_or_image} title={service.title} />
            </div>
            <p className="text-sm font-medium text-white">
              {service.short_description}
            </p>
          </div>

          {service.full_description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-300 sm:text-base">
              {service.full_description}
            </p>
          )}

          {service.features && service.features.length > 0 && (
            <div className="rounded-xl border border-[#26262C] bg-[#0e0e12] p-4">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-[#ff5a1f]">
                Included Focus Areas
              </p>
              <ul className="space-y-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-sm text-neutral-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ff5a1f]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end border-t border-[#26262C] pt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-medium text-white transition-colors hover:bg-[#e14a12]"
            >
              <span>Contact Me</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
