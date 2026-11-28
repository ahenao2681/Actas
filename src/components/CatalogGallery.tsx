import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Download, Maximize2, Search, X } from 'lucide-react';
import { CATALOG_ITEMS } from '../data/catalogData';
import { CatalogCategory, CatalogItem } from '../types';
import { exportCatalogSummaryCsv, exportCatalogSummaryJson } from '../utils/exportUtils';
import { LightboxModal } from './LightboxModal';
import { ResilientImage } from './ResilientImage';

const FAVORITES_STORAGE_KEY = 'medellin_jac_favoritos_v1';

const CATEGORIES: Array<CatalogCategory | 'Favoritos'> = [
  'Todos',
  'Actas JAC',
  'Planillas',
  'Evidencia fotográfica',
  'Empalme y Veeduría',
  'Favoritos',
];

interface CatalogGalleryProps {
  onApplyPreset: (item: CatalogItem) => void;
}

export function CatalogGallery({ onApplyPreset }: CatalogGalleryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<CatalogCategory | 'Favoritos'>('Todos');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [favoriteIds]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesCategory =
        activeFilter === 'Todos'
          ? true
          : activeFilter === 'Favoritos'
          ? favoriteIds.includes(item.id)
          : item.category === activeFilter;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.normative.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeFilter, favoriteIds]);

  const exportLabel = activeFilter === 'Favoritos' ? 'favoritos' : 'catalogo_jac';

  return (
    <section
      id="catalogo"
      aria-labelledby="catalog-heading"
      className="py-14 lg:py-20 border-b border-[#101014]/15 bg-[#EAE7DF]/55"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#101014]/15">
          <div>
            <p className="text-xs font-mono-tabular text-[#4A4A52] mb-2">
              02. Catálogo normativo y formatos establecidos
            </p>
            <h2
              id="catalog-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#101014] tracking-tight text-balance"
            >
              Modelos documentales JAC Medellín
            </h2>
            <p className="mt-2.5 text-base text-[#3A3A42] max-w-[65ch]">
              Consulte los formatos oficiales, guarde sus plantillas frecuentes en favoritos y exporte un resumen técnico para auditoría interna.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={filteredItems.length === 0}
              onClick={() => exportCatalogSummaryCsv(filteredItems, exportLabel)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold border border-[#101014] bg-[#FFFFFF] text-[#101014] hover:bg-[#F4F2ED] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Exportar resumen CSV</span>
            </button>
            <button
              type="button"
              disabled={filteredItems.length === 0}
              onClick={() => exportCatalogSummaryJson(filteredItems, exportLabel)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold bg-[#101014] text-[#F4F2ED] hover:bg-[#2A2A32] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Exportar JSON</span>
            </button>
          </div>
        </div>

        {/* Real-time Search & Filter Toolbar */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:max-w-[380px]">
            <Search
              className="w-4 h-4 text-[#4A4A52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar formatos documentales en tiempo real"
              placeholder="Buscar por código, norma o título..."
              className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm bg-[#FFFFFF] border border-[#101014]/25 text-[#101014] placeholder:text-[#5E5E68]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] flex items-center justify-center text-[#4A4A52] hover:text-[#101014] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filtrar catálogo por categoría"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeFilter === category;
              const label =
                category === 'Favoritos'
                  ? `Favoritos (${favoriteIds.length})`
                  : category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#101014] text-[#F8C300] border-[#101014]'
                      : 'bg-[#FFFFFF] text-[#101014] border-[#101014]/20 hover:bg-[#F4F2ED]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 text-xs font-mono-tabular text-[#4A4A52]">
          Mostrando {filteredItems.length} de {CATALOG_ITEMS.length} especificaciones registradas
        </div>

        {/* Filterable Cards Grid (Zero-pill unboxed metadata) */}
        {filteredItems.length === 0 ? (
          <div className="mt-6 p-10 bg-[#FFFFFF] border border-[#101014]/15 text-center">
            <p className="text-base font-medium text-[#101014]">
              {activeFilter === 'Favoritos'
                ? 'No tiene formatos guardados en favoritos todavía.'
                : 'No se encontraron formatos que coincidan con su búsqueda.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('Todos');
              }}
              className="mt-4 min-h-[44px] px-5 py-2 text-sm font-semibold bg-[#F8C300] text-[#101014] border border-[#101014] cursor-pointer"
            >
              Ver todos los formatos
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const isFav = favoriteIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#101014]/15 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#EAE7DF] overflow-hidden border-b border-[#101014]/12">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5">
                      {/* Clean unboxed metadata without pills */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tabular text-[#4A4A52]">
                        <span>{item.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.updatedAt}</span>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-bold text-[#101014] leading-snug">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#3A3A42] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#101014]/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="min-h-[44px] px-3.5 py-2 text-sm font-semibold bg-[#F4F2ED] text-[#101014] border border-[#101014]/25 hover:bg-[#F8C300] hover:border-[#101014] transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      <span>Ver ficha técnica</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-pressed={isFav}
                      aria-label={
                        isFav
                          ? `Quitar ${item.title} de favoritos`
                          : `Guardar ${item.title} en favoritos`
                      }
                      className={`min-w-[44px] min-h-[44px] px-3 py-2 border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        isFav
                          ? 'bg-[#101014] text-[#F8C300] border-[#101014]'
                          : 'bg-[#FFFFFF] text-[#101014] border-[#101014]/20 hover:bg-[#EAE7DF]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">
                        {isFav ? 'Guardado' : 'Guardar'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <LightboxModal
        item={selectedItem}
        isFavorite={selectedItem ? favoriteIds.includes(selectedItem.id) : false}
        onToggleFavorite={toggleFavorite}
        onUsePreset={(item) => {
          setSelectedItem(null);
          onApplyPreset(item);
        }}
        onClose={() => setSelectedItem(null)}
      />
    </section>
  );
}
