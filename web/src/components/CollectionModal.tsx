import { useEffect } from 'react';
import { X, ExternalLink, Camera } from 'lucide-react';
import type { Collection } from '@/types';

export default function CollectionModal({
  collection,
  onClose,
}: {
  collection: Collection | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!collection) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [collection, onClose]);

  if (!collection) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-label={`${collection.name} collection`}
    >
      <div className="absolute inset-0 bg-cocoa-ink/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-ivory shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-cocoa/10 px-6 py-5 sm:px-8">
          <div>
            <p className="mb-1 text-[11px] font-medium uppercase tracking-widest2 text-rose-deep">
              Featured collection
            </p>
            <h2 className="font-serif text-2xl font-light text-cocoa sm:text-3xl">{collection.name}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close collection"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cocoa/60 transition-colors hover:bg-cocoa/5 hover:text-cocoa"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8">
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-cocoa/70">{collection.description}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {collection.images.map((im) => (
              <figure key={im.url} className="group overflow-hidden rounded-2xl bg-white shadow-sm">
                <img src={im.url} alt={im.alt} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <figcaption className="flex items-center justify-between gap-2 p-3">
                  <span className="flex items-center gap-1.5 text-[11px] text-cocoa/60">
                    <Camera size={11} aria-hidden /> {im.creator}
                  </span>
                  <a
                    href={im.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View original photo on Pexels"
                    className="text-cocoa/40 transition-colors hover:text-cocoa"
                  >
                    <ExternalLink size={13} />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-[12px] text-cocoa/50">
            Photography licensed via Pexels — click any credit to view the original.
          </p>
        </div>
      </div>
    </div>
  );
}
