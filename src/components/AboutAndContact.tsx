import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

export function AboutAndContact() {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('Soporte en unificación de actas PDF');
  const [contactMessage, setContactMessage] = useState('');
  const [ticketCode, setTicketCode] = useState<string | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    const refCode = `SOP-JAC-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketCode(refCode);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <section
      id="proyecto"
      aria-labelledby="about-heading"
      className="py-14 lg:py-20 bg-[#EAE7DF]/45 border-b border-[#101014]/15"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Sobre el Proyecto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pb-14 border-b border-[#101014]/15">
          <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#101014]/15 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono-tabular text-[#4A4A52] mb-2">
                04. Sobre el proyecto institucional
              </p>
              <h2
                id="about-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#101014] tracking-tight text-balance"
              >
                Trazabilidad documental para las Juntas de Acción Comunal de Medellín
              </h2>
              <p className="mt-4 text-base text-[#3A3A42] leading-[1.6]">
                Este laboratorio web nace para responder a una necesidad operativa concreta de los enlaces territoriales de la Alcaldía de Medellín: reunir en un único archivo PDF las actas aprobadas por las JAC, sus planillas manuscritas de asistencia y el soporte fotográfico de campo sin reescribir, comprimir destructivamente ni alterar un solo dato del documento original.
              </p>
              <p className="mt-3 text-base text-[#3A3A42] leading-[1.6]">
                Cada ensamblaje se ejecuta directamente en el equipo del funcionario mediante generación PDF vectorial, calculando la huella criptográfica SHA-256 del acta original e incorporando la firma responsable en una hoja de cierre certificada.
              </p>
            </div>

            <dl className="mt-6 pt-5 border-t border-[#101014]/12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs font-mono-tabular text-[#4A4A52]">Cobertura territorial</dt>
                <dd className="font-display font-bold text-lg text-[#101014] mt-0.5">
                  16 Comunas · 5 Corregimientos
                </dd>
              </div>
              <div>
                <dt className="text-xs font-mono-tabular text-[#4A4A52]">Privacidad de actas</dt>
                <dd className="font-display font-bold text-lg text-[#101014] mt-0.5">
                  100% procesamiento local
                </dd>
              </div>
              <div>
                <dt className="text-xs font-mono-tabular text-[#4A4A52]">Marco normativo</dt>
                <dd className="font-display font-bold text-lg text-[#101014] mt-0.5">
                  Ley 2166 de 2021
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6 flex flex-col border border-[#101014]/15 bg-[#101014]">
            <div className="flex-1 min-h-[260px] overflow-hidden">
              <ResilientImage
                src="/src/assets/images/about_medellin_jac_1795278346390.jpg"
                alt="Centro cívico comunitario de ladrillo y cristal en Medellín rodeado de zonas verdes"
                fallbackTitle="Equipamiento comunitario Medellín"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
            <div className="px-5 py-3.5 bg-[#101014] text-[#F4F2ED] text-xs font-mono-tabular flex flex-wrap items-center justify-between gap-2">
              <span>Red de Equipamientos Comunitarios · Distrito de Medellín</span>
              <span className="text-[#F8C300]">Inspección, Vigilancia y Control</span>
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div id="contacto" className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-mono-tabular text-[#4A4A52] mb-2">
                05. Mesa técnica y contacto
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#101014] tracking-tight">
                Atención a enlaces territoriales y JAC
              </h3>
              <p className="mt-2.5 text-base text-[#3A3A42] leading-[1.6]">
                Si requiere lineamientos sobre formatos de empalme, validación de planillas o jornadas de capacitación en su comuna, registre su solicitud.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#101014]/15 p-5 space-y-3.5 text-sm text-[#101014]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#101014]" aria-hidden="true" />
                <div>
                  <div className="font-semibold">Centro Administrativo Distrital La Alpujarra</div>
                  <div className="text-[#4A4A52]">Calle 44 # 52-165 · Secretaría de Participación Ciudadana</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-[#101014]" aria-hidden="true" />
                <span className="font-mono-tabular">(604) 385 5555 · Ext. Participación Comunal</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-[#101014]" aria-hidden="true" />
                <span className="font-mono-tabular">gestion.jac@medellin.gov.co</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-[#FFFFFF] border border-[#101014]/15 p-6 sm:p-8 space-y-4"
          >
            {ticketCode && (
              <div
                role="status"
                className="p-4 bg-[#101014] text-[#F4F2ED] text-sm flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-[#F8C300] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#F8C300]">
                    Solicitud registrada con radicado {ticketCode}
                  </div>
                  <div className="text-xs text-[#C8C5BC] mt-0.5">
                    El equipo técnico de acompañamiento JAC atenderá su consulta en horario hábil institucional.
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#101014] mb-1">
                  Nombre completo *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Su nombre"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#101014] mb-1">
                  Correo institucional o personal *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="correo@medellin.gov.co"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-medium text-[#101014] mb-1">
                Tipo de consulta
              </label>
              <select
                id="contact-subject"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
              >
                <option value="Soporte en unificación de actas PDF">Soporte en unificación de actas PDF</option>
                <option value="Validación de formatos y planillas JAC">Validación de formatos y planillas JAC</option>
                <option value="Solicitud de taller en comuna o corregimiento">Solicitud de taller en comuna o corregimiento</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-msg" className="block text-sm font-medium text-[#101014] mb-1">
                Detalle de la consulta *
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Indique la comuna, tipo de acta o situación documental..."
                className="w-full px-3 py-2.5 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[48px] px-6 py-3 bg-[#101014] text-[#F4F2ED] font-semibold text-sm hover:bg-[#2A2A32] transition-colors duration-150 cursor-pointer"
            >
              Enviar consulta institucional
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
