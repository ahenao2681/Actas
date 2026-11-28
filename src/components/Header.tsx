import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'unificador', label: 'Unificador' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'talleres', label: 'Talleres' },
  { id: 'proyecto', label: 'Proyecto' },
];

export function Header({ onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4F2ED]/95 backdrop-blur-sm border-b border-[#101014]/15">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('inicio');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#101014] whitespace-nowrap shrink-0"
        >
          Unificación de actas
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="text-sm font-medium text-[#3A3A42] hover:text-[#101014] hover:underline underline-offset-4 decoration-[#101014] transition-colors duration-150 whitespace-nowrap shrink-0 py-2"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('unificador')}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 text-sm font-semibold bg-[#101014] text-[#F4F2ED] hover:bg-[#2A2A32] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Unificar acta
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[#101014]/20 text-[#101014] hover:bg-[#EAE7DF] transition-colors duration-150 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Menú móvil"
          className="md:hidden border-t border-[#101014]/15 bg-[#F4F2ED] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="min-h-[44px] flex items-center px-2 text-base font-medium text-[#101014] hover:bg-[#EAE7DF] transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('unificador')}
            className="mt-2 min-h-[44px] w-full flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-[#F8C300] text-[#101014] border border-[#101014]/20 cursor-pointer"
          >
            Unificar acta
          </button>
        </nav>
      )}
    </header>
  );
}
