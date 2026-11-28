interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#101014] text-[#F4F2ED] py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="font-display text-lg font-bold tracking-tight text-[#F4F2ED]">
            Unificación de actas
          </div>
          <p className="mt-1 text-xs text-[#C8C5BC]">
            Plataforma documental de apoyo para empleados de la Alcaldía de Medellín y Juntas de Acción Comunal.
          </p>
        </div>

        <nav aria-label="Navegación de pie de página" className="flex flex-wrap items-center gap-6 text-sm text-[#C8C5BC]">
          {[
            { id: 'inicio', label: 'Inicio' },
            { id: 'unificador', label: 'Unificador' },
            { id: 'catalogo', label: 'Catálogo' },
            { id: 'talleres', label: 'Talleres' },
            { id: 'contacto', label: 'Contacto' },
          ].map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
              }}
              className="hover:text-[#F8C300] transition-colors duration-150 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
