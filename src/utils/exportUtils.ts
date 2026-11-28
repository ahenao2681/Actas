import { CatalogItem, UnifiedDossierSummary, WorkshopRegistration } from '../types';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCatalogSummaryCsv(items: CatalogItem[], label: string): void {
  const headers = [
    'Codigo',
    'Titulo',
    'Categoria',
    'Normativa',
    'Formato',
    'Ambito',
    'Regla_Integridad',
    'Actualizacion',
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = items.map((item) =>
    [
      item.code,
      item.title,
      item.category,
      item.normative,
      item.pageFormat,
      item.scope,
      item.integrityRule,
      item.updatedAt,
    ]
      .map(escape)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `resumen_${label}_${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportCatalogSummaryJson(items: CatalogItem[], label: string): void {
  const payload = {
    plataforma: 'Unificación de actas — Alcaldía de Medellín JAC',
    exportadoEn: new Date().toISOString(),
    totalRegistros: items.length,
    registros: items.map((item) => ({
      codigo: item.code,
      titulo: item.title,
      categoria: item.category,
      normativa: item.normative,
      formato: item.pageFormat,
      ambito: item.scope,
      reglaIntegridad: item.integrityRule,
      anexosAdmitidos: item.acceptedAttachments,
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `resumen_${label}_${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportTechnicalSheetTxt(item: CatalogItem): void {
  const lines = [
    'ALCALDÍA DE MEDELLÍN · LABORATORIO DOCUMENTAL JAC',
    'FICHA TÉCNICA DE FORMATO ESTABLECIDO',
    '====================================================',
    `Código:             ${item.code}`,
    `Título:             ${item.title}`,
    `Categoría:          ${item.category}`,
    `Normativa:          ${item.normative}`,
    `Formato de página:  ${item.pageFormat}`,
    `Ámbito territorial: ${item.scope}`,
    `Regla de integridad:${item.integrityRule}`,
    `Anexos admitidos:   ${item.acceptedAttachments}`,
    `Última revisión:    ${item.updatedAt}`,
    '',
    'Descripción técnica:',
    item.summary,
    '====================================================',
  ].join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
  triggerDownload(blob, `ficha_${item.code.toLowerCase()}.txt`);
}

export function exportDossierSummary(summary: UnifiedDossierSummary): void {
  const lines = [
    'ALCALDÍA DE MEDELLÍN · COMPROBANTE DE UNIFICACIÓN DE ACTA',
    '========================================================',
    `Fecha de generación:        ${summary.generatedAt}`,
    `Número de acta / radicado:  ${summary.actaNumber}`,
    `Comuna / Corregimiento:     ${summary.comuna}`,
    `Archivo original intacto:   ${summary.baseFileName}`,
    `Folios originales:          ${summary.basePageCount}`,
    `Huella SHA-256 original:    ${summary.baseSha256}`,
    `Archivos de planilla:       ${summary.attendanceFilesCount} (${summary.attendancePagesCount} folios)`,
    `Evidencias fotográficas:    ${summary.photoCount}`,
    `Total folios unificados:    ${summary.totalUnifiedPages}`,
    '--------------------------------------------------------',
    `Responsable de firma:       ${summary.signerName}`,
    `Cargo institucional:        ${summary.signerRole}`,
    `Documento / Registro:       ${summary.signerDocument}`,
    `Modalidad de firma:         ${
      summary.signatureMode === 'certification-page'
        ? 'Hoja de certificación y cierre anexo (cero alteración)'
        : 'Estampado adicional sobre última página + certificación'
    }`,
    '========================================================',
  ].join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
  const safeActa = summary.actaNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
  triggerDownload(blob, `resumen_acta_${safeActa}.txt`);
}

export function exportWorkshopsSummary(registrations: WorkshopRegistration[]): void {
  const payload = {
    plataforma: 'Unificación de actas — Inscripciones a Talleres JAC',
    exportadoEn: new Date().toISOString(),
    totalInscripciones: registrations.length,
    inscripciones: registrations,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `inscripciones_talleres_jac_${new Date().toISOString().slice(0, 10)}.json`);
}
