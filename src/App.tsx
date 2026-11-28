import { useState } from 'react';
import { AboutAndContact } from './components/AboutAndContact';
import { CatalogGallery } from './components/CatalogGallery';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PdfUnifierLab, UnifierPreset } from './components/PdfUnifierLab';
import { WorkshopsSection } from './components/WorkshopsSection';
import { CatalogItem } from './types';

export default function App() {
  const [unifierPreset, setUnifierPreset] = useState<UnifierPreset | null>(null);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyCatalogPreset = (item: CatalogItem) => {
    setUnifierPreset({
      comuna: item.recommendedPreset.comuna,
      role: item.recommendedPreset.role,
      signatureMode: item.recommendedPreset.signatureMode,
      formatCode: item.code,
    });
    scrollToSection('unificador');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F2ED] text-[#101014]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#F8C300] focus:text-[#101014] focus:font-semibold"
      >
        Saltar al contenido principal
      </a>

      <Header onNavigate={scrollToSection} />

      <main id="contenido-principal" className="flex-1">
        <HeroSection onStartUnifying={() => scrollToSection('unificador')} />
        <PdfUnifierLab preset={unifierPreset} />
        <CatalogGallery onApplyPreset={handleApplyCatalogPreset} />
        <WorkshopsSection />
        <AboutAndContact />
      </main>

      <Footer onNavigate={scrollToSection} />
    </div>
  );
}
