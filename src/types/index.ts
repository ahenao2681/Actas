export type CatalogCategory =
  | 'Todos'
  | 'Actas JAC'
  | 'Planillas'
  | 'Evidencia fotográfica'
  | 'Empalme y Veeduría';

export interface CatalogItem {
  id: string;
  code: string;
  title: string;
  category: Exclude<CatalogCategory, 'Todos'>;
  normative: string;
  pageFormat: string;
  scope: string;
  integrityRule: string;
  acceptedAttachments: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  updatedAt: string;
  recommendedPreset: {
    comuna: string;
    role: string;
    signatureMode: 'certification-page' | 'stamp-last-page';
  };
}

export type WorkshopModality = 'Todas' | 'Presencial' | 'Virtual';

export interface WorkshopItem {
  id: string;
  code: string;
  title: string;
  modality: Exclude<WorkshopModality, 'Todas'>;
  dateLabel: string;
  schedule: string;
  location: string;
  instructor: string;
  seatsTotal: number;
  seatsAvailable: number;
  description: string;
}

export interface WorkshopRegistration {
  id: string;
  workshopId: string;
  workshopTitle: string;
  workshopCode: string;
  fullName: string;
  email: string;
  dependency: string;
  comuna: string;
  registeredAt: string;
}

export interface PhotoAttachment {
  id: string;
  file: File;
  previewUrl: string;
  caption: string;
  location: string;
  takenDate: string;
}

export interface AttendanceAttachment {
  id: string;
  file: File;
  kind: 'pdf' | 'image';
  pageCount: number;
  previewUrl?: string;
}

export interface UnifiedDossierSummary {
  generatedAt: string;
  actaNumber: string;
  comuna: string;
  baseFileName: string;
  basePageCount: number;
  baseSha256: string;
  attendanceFilesCount: number;
  attendancePagesCount: number;
  photoCount: number;
  totalUnifiedPages: number;
  signerName: string;
  signerRole: string;
  signerDocument: string;
  signatureMode: 'certification-page' | 'stamp-last-page';
}
