import { useEffect } from 'react';
import { Bookmark, Download, FileCheck, X } from 'lucide-react';
import { CatalogItem } from '../types';
import { exportTechnicalSheetTxt } from '../utils/exportUtils';
import { ResilientImage } from './ResilientImage';

interface LightboxModalProps {
  item: CatalogItem | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onUsePreset: (item: CatalogItem) => void;
  onClose: () => void;
}

export function LightboxModal({
  item,
  isFavorite,
  onToggleFavorite,
  onUsePreset,
  onClose,
}: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101014]/80 p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[980px] bg-[#F4F2ED] border border-[#101014] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-[#101014] text-[#F4F2ED] flex items-center justify-between gap-4">
          <div className="text-xs font-mono-tabular text-[#F8C300]">
            Ficha técnica · {item.code} · {item.category}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de ficha técnica"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F4F2ED] hover:bg-[#F4F2ED]/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content Split */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-6 bg-[#EAE7DF] border-b md:border-b-0 md:border-r border-[#101014]/15 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={item.imageUrl}
                alt={item.imageAlt}
                fallbackTitle={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 text-xs text-[#4A4A52] border-t border-[#101014]/10">
              {item.imageAlt}
            </div>
          </div>

          <div className="md:col-span-6 p-6 flex flex-col justify-between gap-6">
            <div>
              <h3
                id="lightbox-title"
                className="font-display text-2xl font-bold text-[#101014] leading-tight text-balance"
              >
                {item.title}
              </h3>
              <p className="mt-3 text-sm text-[#3A3A42] leading-relaxed">
                {item.summary}
              </p>

              {/* Technical specification list */}
              <dl className="mt-5 divide-y divide-[#101014]/12 border-t border-b border-[#101014]/12 text-sm">
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Código</dt>
                  <dd className="col-span-7 font-mono-tabular font-medium text-[#101014]">{item.code}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Normativa</dt>
                  <dd className="col-span-7 text-[#101014]">{item.normative}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Formato</dt>
                  <dd className="col-span-7 font-mono-tabular text-[#101014]">{item.pageFormat}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Ámbito</dt>
                  <dd className="col-span-7 text-[#101014]">{item.scope}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Integridad</dt>
                  <dd className="col-span-7 text-[#101014]">{item.integrityRule}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-2">
                  <dt className="col-span-5 text-xs font-mono-tabular text-[#4A4A52]">Anexos</dt>
                  <dd className="col-span-7 text-[#101014]">{item.acceptedAttachments}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onUsePreset(item)}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#F8C300] text-[#101014] border border-[#101014] font-semibold text-sm hover:bg-[#e5b300] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileCheck className="w-4 h-4" aria-hidden="true" />
                <span>Aplicar parámetros en el Unificador</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.id)}
                  className={`min-h-[44px] px-3 py-2 text-xs font-medium border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isFavorite
                      ? 'bg-[#101014] text-[#F8C300] border-[#101014]'
                      : 'bg-[#FFFFFF] text-[#101014] border-[#101014]/25 hover:bg-[#EAE7DF]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span>{isFavorite ? 'En favoritos' : 'Guardar favorito'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportTechnicalSheetTxt(item)}
                  className="min-h-[44px] px-3 py-2 text-xs font-medium border border-[#101014]/25 bg-[#FFFFFF] text-[#101014] hover:bg-[#EAE7DF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Exportar ficha (.TXT)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
