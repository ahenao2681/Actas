import { ArrowDownRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartUnifying: () => void;
}

const LAB_PILLARS = [
  {
    index: '01',
    title: 'Integridad sin alteraciones',
    detail: 'Conserva folios originales y sella huella SHA-256.',
  },
  {
    index: '02',
    title: 'Planillas de asistencia',
    detail: 'Anexa archivos PDF o escaneos en formato Carta.',
  },
  {
    index: '03',
    title: 'Registro fotográfico',
    detail: 'Maquetación uniforme de 2 evidencias por hoja.',
  },
  {
    index: '04',
    title: 'Firma institucional',
    detail: 'Trazo manuscrito digitalizado y hoja de cierre.',
  },
];

export function HeroSection({ onStartUnifying }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="lab-grid-surface border-b border-[#101014]/15"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-[#F4F2ED] border border-[#101014]/15 p-6 sm:p-8 lg:p-10">
            <div>
              <p className="text-xs sm:text-sm font-mono-tabular text-[#4A4A52] tracking-wide mb-4">
                Alcaldía de Medellín · Secretaría de Participación Ciudadana · JAC
              </p>

              <h1
                id="hero-heading"
                className="font-display font-bold text-[#101014] tracking-tight leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.35rem)' }}
              >
                Unificación de actas en PDF sin alterar la información original
              </h1>

              <p className="mt-5 text-base text-[#2E2E36] leading-[1.6] max-w-[60ch]">
                Consolide en un solo expediente oficial el acta aprobada por la Junta de Acción Comunal, sus planillas de asistencia, las fotografías de evidencia bajo formato establecido y la firma responsable del funcionario.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#101014]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={onStartUnifying}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 bg-[#F8C300] text-[#101014] font-semibold text-base border border-[#101014] hover:bg-[#e5b300] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Abrir laboratorio PDF</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <span className="text-xs font-mono-tabular text-[#4A4A52]">
                Procesamiento local en navegador · Cero envío externo
              </span>
            </div>
          </div>

          {/* Right visual laboratory anchor */}
          <div className="lg:col-span-6 flex flex-col bg-[#101014] border border-[#101014]">
            <div className="relative flex-1 min-h-[260px] lg:min-h-0 overflow-hidden">
              <ResilientImage
                src="/src/assets/images/hero_lab_archive_1795278346328.jpg"
                alt="Mesa de laboratorio documental con actas municipales en papel cálido, regla graduada negra y separador amarillo"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Laboratorio documental JAC Medellín"
              />
            </div>
            <div className="px-5 py-3.5 bg-[#101014] text-[#F4F2ED] border-t border-[#F4F2ED]/15 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
              <span>Fig. 01 — Estación de consolidación documental JAC</span>
              <span className="text-[#F8C300]">Formato Carta · 215.9 × 279.4 mm</span>
            </div>
          </div>
        </div>

        {/* 4-Column Specifications Strip directly below Hero split */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#101014]/15 bg-[#F4F2ED] divide-y sm:divide-y-0 sm:divide-x divide-[#101014]/15">
          {LAB_PILLARS.map((pillar) => (
            <div key={pillar.index} className="p-5">
              <div className="text-xs font-mono-tabular text-[#4A4A52] mb-1.5">
                {pillar.index}. Protocolo técnico
              </div>
              <h2 className="font-display text-base font-semibold text-[#101014]">
                {pillar.title}
              </h2>
              <p className="mt-1 text-sm text-[#4A4A52] leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
