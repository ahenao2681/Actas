import { WorkshopItem } from '../types';

export const WORKSHOPS_DATA: WorkshopItem[] = [
  {
    id: 'tal-01',
    code: 'TAL-JAC-101',
    title: 'Estandarización de Actas PDF y Anexos sin Alteración',
    modality: 'Presencial',
    dateLabel: '2026-12-03',
    schedule: '08:30 – 11:30',
    location: 'Centro Administrativo La Alpujarra · Sala Participación Piso 4',
    instructor: 'Dra. Lina María Restrepo · Equipo IVC Comunal',
    seatsTotal: 32,
    seatsAvailable: 11,
    description:
      'Sesión práctica dirigida a enlaces territoriales y secretarios de JAC sobre consolidación de actas en PDF preservando la integridad vectorial y la huella SHA-256.',
  },
  {
    id: 'tal-02',
    code: 'TAL-JAC-102',
    title: 'Digitalización de Planillas de Asistencia y Control de Quórum',
    modality: 'Virtual',
    dateLabel: '2026-12-09',
    schedule: '14:00 – 16:30',
    location: 'Sala Institucional Teams · Alcaldía de Medellín',
    instructor: 'Ing. Andrés Felipe Gómez · Archivo Comunal',
    seatsTotal: 60,
    seatsAvailable: 24,
    description:
      'Criterios de escaneo, legibilidad de cédulas y rúbricas manuscritas, y anexado ordenado al expediente único bajo la Ley 2166 de 2021.',
  },
  {
    id: 'tal-03',
    code: 'TAL-JAC-103',
    title: 'Registro Fotográfico Verificable y Firma Certificada de Cierre',
    modality: 'Presencial',
    dateLabel: '2026-12-15',
    schedule: '09:00 – 12:00',
    location: 'UVA La Ladera · Salón Comunal de Laboratorio',
    instructor: 'Arq. Carolina Vélez · Secretaría de Participación',
    seatsTotal: 28,
    seatsAvailable: 7,
    description:
      'Lineamientos de encuadre documental, rotulado por comuna, maquetación en retícula estándar y estampado de firma electrónica responsable.',
  },
  {
    id: 'tal-04',
    code: 'TAL-JAC-104',
    title: 'Clínica de Auditoría Documental y Empalme de Juntas',
    modality: 'Virtual',
    dateLabel: '2026-12-18',
    schedule: '16:00 – 18:00',
    location: 'Sala Institucional Teams · Alcaldía de Medellín',
    instructor: 'Abg. Julián David Cano · Dirección Jurídica JAC',
    seatsTotal: 50,
    seatsAvailable: 19,
    description:
      'Revisión de casos reales de rechazo por actas modificadas y demostración de exportación de resúmenes técnicos para archivos de inspección y vigilancia.',
  },
];
