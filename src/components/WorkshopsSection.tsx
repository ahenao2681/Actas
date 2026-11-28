import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Download, MapPin, Search, Trash2, Users } from 'lucide-react';
import { MEDELLIN_COMUNAS } from '../data/catalogData';
import { WORKSHOPS_DATA } from '../data/workshopsData';
import { WorkshopItem, WorkshopModality, WorkshopRegistration } from '../types';
import { exportWorkshopsSummary } from '../utils/exportUtils';

const WORKSHOPS_STORAGE_KEY = 'medellin_jac_inscripciones_v1';

export function WorkshopsSection() {
  const [modalityFilter, setModalityFilter] = useState<WorkshopModality>('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkshopItem>(WORKSHOPS_DATA[0]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dependency, setDependency] = useState('Secretaría de Participación Ciudadana');
  const [comuna, setComuna] = useState('Comuna 10 - La Candelaria');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [registrations, setRegistrations] = useState<WorkshopRegistration[]>(() => {
    try {
      const raw = window.localStorage.getItem(WORKSHOPS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as WorkshopRegistration[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSHOPS_STORAGE_KEY, JSON.stringify(registrations));
    } catch {
      // Ignore storage quota errors
    }
  }, [registrations]);

  const filteredWorkshops = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return WORKSHOPS_DATA.filter((w) => {
      if (modalityFilter !== 'Todas' && w.modality !== modalityFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.code.toLowerCase().includes(q) ||
        w.location.toLowerCase().includes(q) ||
        w.instructor.toLowerCase().includes(q)
      );
    });
  }, [modalityFilter, searchTerm]);

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!fullName.trim() || !email.trim()) {
      setFormError('Complete su nombre y correo institucional para confirmar el cupo.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = registrations.some(
      (r) => r.workshopId === selectedWorkshop.id && r.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      setFormError('Ya existe una inscripción guardada con este correo para el taller seleccionado.');
      return;
    }

    const record: WorkshopRegistration = {
      id: `INS-${Date.now().toString().slice(-6)}`,
      workshopId: selectedWorkshop.id,
      workshopTitle: selectedWorkshop.title,
      workshopCode: selectedWorkshop.code,
      fullName: fullName.trim(),
      email: email.trim(),
      dependency: dependency.trim(),
      comuna,
      registeredAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    setRegistrations((prev) => [record, ...prev]);
    setSuccessMsg(
      `Inscripción confirmada (${record.id}) para ${selectedWorkshop.code} · ${selectedWorkshop.title}.`
    );
    setFullName('');
    setEmail('');
  };

  const removeRegistration = (id: string) => {
    setRegistrations((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <section
      id="talleres"
      aria-labelledby="workshops-heading"
      className="py-14 lg:py-20 border-b border-[#101014]/15 bg-[#F4F2ED]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#101014]/15">
          <div>
            <p className="text-xs font-mono-tabular text-[#4A4A52] mb-2">
              03. Formación operativa para funcionarios y dignatarios
            </p>
            <h2
              id="workshops-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#101014] tracking-tight text-balance"
            >
              Talleres e inscripción institucional
            </h2>
            <p className="mt-2.5 text-base text-[#3A3A42] max-w-[65ch]">
              Capacitaciones prácticas sobre estandarización de actas PDF, custodia de planillas y verificación documental en las comunas de Medellín.
            </p>
          </div>

          {registrations.length > 0 && (
            <button
              type="button"
              onClick={() => exportWorkshopsSummary(registrations)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs font-semibold bg-[#101014] text-[#F4F2ED] hover:bg-[#2A2A32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Exportar mis inscripciones ({registrations.length})</span>
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-[340px]">
            <Search
              className="w-4 h-4 text-[#4A4A52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Filtrar talleres por tema o sede"
              placeholder="Buscar taller o sede..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#FFFFFF] border border-[#101014]/25 text-[#101014] placeholder:text-[#5E5E68]"
            />
          </div>

          <div role="group" aria-label="Filtrar por modalidad" className="flex items-center gap-1.5">
            {(['Todas', 'Presencial', 'Virtual'] as WorkshopModality[]).map((mod) => {
              const active = modalityFilter === mod;
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setModalityFilter(mod)}
                  className={`min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium border transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#101014] text-[#F8C300] border-[#101014]'
                      : 'bg-[#FFFFFF] text-[#101014] border-[#101014]/20 hover:bg-[#EAE7DF]'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Split: Workshop Cards + Enrollment Form */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            {filteredWorkshops.length === 0 ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#101014]/15 text-sm text-[#4A4A52]">
                No hay talleres disponibles con los criterios de búsqueda actuales.
              </div>
            ) : (
              filteredWorkshops.map((workshop) => {
                const isSelected = selectedWorkshop.id === workshop.id;
                const localEnrolledCount = registrations.filter(
                  (r) => r.workshopId === workshop.id
                ).length;
                const remaining = Math.max(0, workshop.seatsAvailable - localEnrolledCount);

                return (
                  <article
                    key={workshop.id}
                    className={`p-5 sm:p-6 border transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#101014]'
                        : 'bg-[#FFFFFF] border-[#101014]/15 hover:border-[#101014]/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular text-[#4A4A52]">
                      <span>
                        {workshop.code} · {workshop.modality}
                      </span>
                      <span>
                        Cupos disponibles: {remaining} / {workshop.seatsTotal}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-[#101014]">
                      {workshop.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#3A3A42] leading-relaxed">
                      {workshop.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#101014]/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A4A52]">
                      <div className="flex items-center gap-1.5 font-mono-tabular">
                        <Calendar className="w-3.5 h-3.5 shrink-0 text-[#101014]" aria-hidden="true" />
                        <span>
                          {workshop.dateLabel} · {workshop.schedule}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#101014]" aria-hidden="true" />
                        <span className="truncate">{workshop.location}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#4A4A52] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#101014]" aria-hidden="true" />
                        <span>{workshop.instructor}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedWorkshop(workshop);
                          setFormError(null);
                          setSuccessMsg(null);
                        }}
                        className={`min-h-[44px] px-4 py-2 text-xs font-semibold border transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-[#F8C300] text-[#101014] border-[#101014]'
                            : 'bg-[#F4F2ED] text-[#101014] border-[#101014]/25 hover:bg-[#EAE7DF]'
                        }`}
                      >
                        {isSelected ? 'Seleccionado para inscripción' : 'Seleccionar taller'}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Right: Registration Form + LocalStorage Enrolled List */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleEnrollSubmit}
              className="bg-[#FFFFFF] border border-[#101014] p-6 space-y-4"
            >
              <div className="pb-3 border-b border-[#101014]/15">
                <div className="text-xs font-mono-tabular text-[#4A4A52]">
                  Registro en taller · {selectedWorkshop.code}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#101014]">
                  {selectedWorkshop.title}
                </h3>
              </div>

              {formError && (
                <div role="alert" className="p-3 bg-[#101014] text-[#F8C300] text-xs font-medium">
                  {formError}
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="p-3 bg-[#EAE7DF] border border-[#101014] text-[#101014] text-xs font-medium flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="ws-fullname" className="block text-sm font-medium text-[#101014] mb-1">
                  Nombre completo *
                </label>
                <input
                  id="ws-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nombre del funcionario o dignatario"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>

              <div>
                <label htmlFor="ws-email" className="block text-sm font-medium text-[#101014] mb-1">
                  Correo electrónico *
                </label>
                <input
                  id="ws-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nombre@medellin.gov.co"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>

              <div>
                <label htmlFor="ws-dep" className="block text-sm font-medium text-[#101014] mb-1">
                  Dependencia o Junta JAC
                </label>
                <input
                  id="ws-dep"
                  type="text"
                  value={dependency}
                  onChange={(e) => setDependency(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>

              <div>
                <label htmlFor="ws-comuna" className="block text-sm font-medium text-[#101014] mb-1">
                  Comuna o corregimiento
                </label>
                <select
                  id="ws-comuna"
                  value={comuna}
                  onChange={(e) => setComuna(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                >
                  {MEDELLIN_COMUNAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 bg-[#F8C300] text-[#101014] border border-[#101014] font-semibold text-sm hover:bg-[#e5b300] transition-colors duration-150 cursor-pointer"
              >
                Confirmar inscripción en taller
              </button>
            </form>

            {registrations.length > 0 && (
              <div className="bg-[#101014] text-[#F4F2ED] p-5 border border-[#101014]">
                <h4 className="font-display text-base font-semibold text-[#F4F2ED] mb-3">
                  Inscripciones guardadas en este equipo ({registrations.length})
                </h4>
                <ul className="divide-y divide-[#F4F2ED]/15 text-xs">
                  {registrations.map((reg) => (
                    <li key={reg.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-mono-tabular text-[#F8C300]">
                          {reg.id} · {reg.workshopCode}
                        </div>
                        <div className="font-medium text-[#F4F2ED] truncate mt-0.5">
                          {reg.fullName}
                        </div>
                        <div className="text-[#C8C5BC] truncate">
                          {reg.comuna} · {reg.registeredAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRegistration(reg.id)}
                        aria-label={`Anular inscripción ${reg.id}`}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#C8C5BC] hover:text-[#F8C300] shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
