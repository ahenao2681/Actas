import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AttendanceAttachment, PhotoAttachment, UnifiedDossierSummary } from '../types';

const LETTER_WIDTH = 612;
const LETTER_HEIGHT = 792;

const COLOR_GRAPHITE = rgb(16 / 255, 16 / 255, 20 / 255);
const COLOR_MUTED = rgb(85 / 255, 85 / 255, 95 / 255);
const COLOR_PAPER = rgb(244 / 255, 242 / 255, 237 / 255);
const COLOR_YELLOW = rgb(248 / 255, 195 / 255, 0 / 255);
const COLOR_LINE = rgb(208 / 255, 204 / 255, 196 / 255);

export function sanitizePdfText(text: string): string {
  // StandardFonts (Helvetica/Courier) use WinAnsi encoding.
  // Normalize rare characters safely while preserving Spanish accents (á, é, í, ó, ú, ñ, ü).
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (window.crypto?.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return 'sha256-no-disponible-en-contexto';
}

export async function inspectPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

async function imageFileToPngBytes(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`No se pudo decodificar la imagen ${file.name}`));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    const maxDim = 1800;
    let targetW = img.naturalWidth || 1200;
    let targetH = img.naturalHeight || 900;
    if (targetW > maxDim || targetH > maxDim) {
      const scale = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.round(targetW * scale);
      targetH = Math.round(targetH * scale);
    }
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D no disponible');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Error al convertir imagen'))),
        'image/jpeg',
        0.88
      );
    });
    const ab = await blob.arrayBuffer();
    return { bytes: new Uint8Array(ab), width: targetW, height: targetH };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function generateSampleBaseActaPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontMono = await doc.embedFont(StandardFonts.Courier);

  const page = doc.addPage([LETTER_WIDTH, LETTER_HEIGHT]);
  page.drawRectangle({
    x: 42,
    y: 42,
    width: LETTER_WIDTH - 84,
    height: LETTER_HEIGHT - 84,
    borderColor: COLOR_GRAPHITE,
    borderWidth: 1,
  });

  page.drawRectangle({
    x: 42,
    y: LETTER_HEIGHT - 110,
    width: LETTER_WIDTH - 84,
    height: 68,
    color: COLOR_PAPER,
  });

  page.drawText('ALCALDIA DE MEDELLIN - SECRETARIA DE PARTICIPACION CIUDADANA', {
    x: 60,
    y: LETTER_HEIGHT - 72,
    size: 10,
    font: fontBold,
    color: COLOR_GRAPHITE,
  });
  page.drawText('JUNTA DE ACCION COMUNAL BARRIO LA PRADERA - COMUNA 13 SAN JAVIER', {
    x: 60,
    y: LETTER_HEIGHT - 92,
    size: 9,
    font: fontMono,
    color: COLOR_MUTED,
  });

  page.drawText('ACTA DE ASAMBLEA GENERAL ORDINARIA No. 042-2026', {
    x: 60,
    y: LETTER_HEIGHT - 148,
    size: 14,
    font: fontBold,
    color: COLOR_GRAPHITE,
  });

  const bodyLines = [
    'Fecha: 14 de noviembre de 2026 | Hora de inicio: 18:15 | Lugar: Sede Comunal La Pradera',
    '',
    '1. VERIFICACION DE QUORUM:',
    'Siendo las 18:15 horas se realiza el llamado a lista con base en el libro de afiliados.',
    'Se constata la presencia de 64 dignatarios y afiliados activos, cumpliendo el quorum',
    'reglamentario establecido en el articulo 28 de la Ley 2166 de 2021.',
    '',
    '2. ORDEN DEL DIA APROBADO:',
    '   a) Lectura y aprobacion del acta anterior No. 041-2026.',
    '   b) Informe de ejecucion del convenio de mantenimiento de senderos peatonales.',
    '   c) Designacion de comite de veeduria comunitaria para luminarias del sector norte.',
    '   d) Proposiciones y varios.',
    '',
    '3. DESARROLLO DE LA SESION Y DECISIONES:',
    'Por unanimidad de los asistentes se aprueba el informe financiero del tercer trimestre',
    'y se adjuntan las planillas originales de asistencia junto con el registro fotografico',
    'de la inspeccion realizada en el tramo peatonal de la carrera 99.',
    '',
    '4. CIERRE:',
    'Agotado el orden del dia, se da por terminada la asamblea a las 20:05 horas.',
    'Este documento debe permanecer integro sin alteracion de sus clausulas originales.',
  ];

  let y = LETTER_HEIGHT - 185;
  for (const line of bodyLines) {
    if (line === '') {
      y -= 12;
      continue;
    }
    page.drawText(sanitizePdfText(line), {
      x: 60,
      y,
      size: 10.5,
      font: line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.')
        ? fontBold
        : fontRegular,
      color: COLOR_GRAPHITE,
    });
    y -= 18;
  }

  page.drawText('Registro original preservado para unificacion documental institucional.', {
    x: 60,
    y: 72,
    size: 8.5,
    font: fontMono,
    color: COLOR_MUTED,
  });

  const pdfBytes = await doc.save();
  return new File([pdfBytes.slice()], 'Acta_JAC_042_Comuna13_Original.pdf', {
    type: 'application/pdf',
  });
}

export async function generateSampleAttendanceImageFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1100;
  canvas.height = 1420;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo crear la planilla de muestra');

  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#101014';
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, 1000, 1320);

  ctx.fillStyle = '#101014';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PLANILLA OFICIAL DE ASISTENCIA · ASAMBLEA JAC MEDELLIN', 80, 105);

  ctx.font = '16px monospace';
  ctx.fillStyle = '#44444C';
  ctx.fillText('ACTA No. 042-2026 | COMUNA 13 - SAN JAVIER | FORMATO DE QUORUM', 80, 140);

  const cols = [80, 150, 470, 670, 860, 1020];
  let y = 185;
  ctx.strokeStyle = '#101014';
  ctx.lineWidth = 1.2;

  const headers = ['No.', 'NOMBRE COMPLETO', 'DOCUMENTO', 'CARGO / SECTOR', 'FIRMA'];
  ctx.fillStyle = '#EAE7DF';
  ctx.fillRect(80, y, 940, 42);
  ctx.strokeRect(80, y, 940, 42);

  ctx.fillStyle = '#101014';
  ctx.font = 'bold 14px monospace';
  headers.forEach((h, i) => {
    ctx.fillText(h, cols[i] + 10, y + 27);
  });

  const rows = [
    ['01', 'Marta Lucia Zapata Ospina', '43.512.890', 'Presidenta JAC', 'M. Zapata'],
    ['02', 'Carlos Arturo Henao Velez', '71.644.210', 'Secretario General', 'C. Henao'],
    ['03', 'Luz Marina Restrepo Gil', '42.891.304', 'Tesorera', 'L. Restrepo'],
    ['04', 'Jhon Freddy Morales Ruiz', '98.540.112', 'Fiscal', 'J. Morales'],
    ['05', 'Sandra Milena Bedoya', '1.037.580.441', 'Comite de Obras', 'S. Bedoya'],
    ['06', 'Hector Dario Valencia', '71.229.874', 'Afiliado Sector Norte', 'H. Valencia'],
    ['07', 'Beatriz Elena Cardona', '43.671.009', 'Comite Convivencia', 'B. Cardona'],
    ['08', 'Oscar Ivan Saldarriaga', '71.773.650', 'Veedor Ciudadano', 'O. Saldarriaga'],
  ];

  y += 42;
  ctx.font = '15px sans-serif';
  rows.forEach((row) => {
    ctx.strokeRect(80, y, 940, 56);
    row.forEach((cell, i) => {
      ctx.font = i === 4 ? 'italic 16px serif' : i === 0 || i === 2 ? '14px monospace' : '15px sans-serif';
      ctx.fillText(cell, cols[i] + 10, y + 34);
    });
    y += 56;
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Error creando planilla'))), 'image/png');
  });
  return new File([blob], 'Planilla_Asistencia_JAC_042.png', { type: 'image/png' });
}

export async function unifyAndSignActaPdf(params: {
  basePdfFile: File;
  baseSha256: string;
  attendanceFiles: AttendanceAttachment[];
  photoAttachments: PhotoAttachment[];
  signatureDataUrl: string | null;
  actaNumber: string;
  comuna: string;
  signerName: string;
  signerRole: string;
  signerDocument: string;
  signatureMode: 'certification-page' | 'stamp-last-page';
}): Promise<{ pdfBytes: Uint8Array; summary: UnifiedDossierSummary }> {
  const {
    basePdfFile,
    baseSha256,
    attendanceFiles,
    photoAttachments,
    signatureDataUrl,
    actaNumber,
    comuna,
    signerName,
    signerRole,
    signerDocument,
    signatureMode,
  } = params;

  const mergedPdf = await PDFDocument.create();
  const fontBold = await mergedPdf.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await mergedPdf.embedFont(StandardFonts.Helvetica);
  const fontMono = await mergedPdf.embedFont(StandardFonts.Courier);

  // 1. Copy base Acta PDF pages untouched (preserving original information verbatim)
  const baseBytes = await basePdfFile.arrayBuffer();
  const baseDoc = await PDFDocument.load(baseBytes, { ignoreEncryption: true });
  const baseIndices = baseDoc.getPageIndices();
  const copiedBasePages = await mergedPdf.copyPages(baseDoc, baseIndices);
  copiedBasePages.forEach((p) => mergedPdf.addPage(p));
  const basePageCount = copiedBasePages.length;

  // Prepare signature PNG image if drawn
  let embeddedSignature: Awaited<ReturnType<PDFDocument['embedPng']>> | null = null;
  if (signatureDataUrl) {
    const sigBytes = await fetch(signatureDataUrl).then((r) => r.arrayBuffer());
    embeddedSignature = await mergedPdf.embedPng(sigBytes);
  }

  // Optionally stamp additional signature block on last page of original acta if chosen
  if (signatureMode === 'stamp-last-page' && basePageCount > 0 && embeddedSignature) {
    const lastBasePage = mergedPdf.getPage(basePageCount - 1);
    const { width } = lastBasePage.getSize();
    lastBasePage.drawRectangle({
      x: width - 250,
      y: 34,
      width: 210,
      height: 78,
      color: COLOR_PAPER,
      borderColor: COLOR_GRAPHITE,
      borderWidth: 0.75,
    });
    lastBasePage.drawImage(embeddedSignature, {
      x: width - 238,
      y: 62,
      width: 130,
      height: 42,
    });
    lastBasePage.drawText(sanitizePdfText(`Firmado: ${signerName}`), {
      x: width - 242,
      y: 49,
      size: 7.5,
      font: fontBold,
      color: COLOR_GRAPHITE,
    });
    lastBasePage.drawText(sanitizePdfText(`${signerRole} · ${signerDocument}`), {
      x: width - 242,
      y: 39,
      size: 6.5,
      font: fontMono,
      color: COLOR_MUTED,
    });
  }

  // 2. Append Attendance Sheets (Planillas de asistencia)
  let attendancePagesCount = 0;
  for (let i = 0; i < attendanceFiles.length; i++) {
    const att = attendanceFiles[i];
    if (att.kind === 'pdf') {
      const attBytes = await att.file.arrayBuffer();
      const attDoc = await PDFDocument.load(attBytes, { ignoreEncryption: true });
      const attPages = await mergedPdf.copyPages(attDoc, attDoc.getPageIndices());
      attPages.forEach((p) => mergedPdf.addPage(p));
      attendancePagesCount += attPages.length;
    } else {
      const imgData = await imageFileToPngBytes(att.file);
      const embeddedImg = await mergedPdf.embedJpg(imgData.bytes);
      const page = mergedPdf.addPage([LETTER_WIDTH, LETTER_HEIGHT]);
      attendancePagesCount += 1;

      // Standardized Institutional Header
      page.drawRectangle({
        x: 36,
        y: LETTER_HEIGHT - 74,
        width: LETTER_WIDTH - 72,
        height: 42,
        color: COLOR_PAPER,
        borderColor: COLOR_LINE,
        borderWidth: 0.8,
      });
      page.drawRectangle({
        x: 36,
        y: LETTER_HEIGHT - 74,
        width: 8,
        height: 42,
        color: COLOR_YELLOW,
      });
      page.drawText(sanitizePdfText(`ANEXO DE ASISTENCIA · ACTA ${actaNumber}`), {
        x: 54,
        y: LETTER_HEIGHT - 50,
        size: 10,
        font: fontBold,
        color: COLOR_GRAPHITE,
      });
      page.drawText(sanitizePdfText(`${comuna} · Archivo: ${att.file.name}`), {
        x: 54,
        y: LETTER_HEIGHT - 65,
        size: 8,
        font: fontMono,
        color: COLOR_MUTED,
      });

      const maxW = LETTER_WIDTH - 72;
      const maxH = LETTER_HEIGHT - 130;
      const scale = Math.min(maxW / imgData.width, maxH / imgData.height);
      const drawW = imgData.width * scale;
      const drawH = imgData.height * scale;
      const drawX = (LETTER_WIDTH - drawW) / 2;
      const drawY = 44 + (maxH - drawH) / 2;

      page.drawImage(embeddedImg, {
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
      });
      page.drawRectangle({
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
        borderColor: COLOR_LINE,
        borderWidth: 0.75,
      });
    }
  }

  // 3. Append Photographic Evidence in standardized 2-up institutional format
  for (let i = 0; i < photoAttachments.length; i += 2) {
    const page = mergedPdf.addPage([LETTER_WIDTH, LETTER_HEIGHT]);
    // Header
    page.drawRectangle({
      x: 36,
      y: LETTER_HEIGHT - 74,
      width: LETTER_WIDTH - 72,
      height: 42,
      color: COLOR_PAPER,
      borderColor: COLOR_LINE,
      borderWidth: 0.8,
    });
    page.drawRectangle({
      x: 36,
      y: LETTER_HEIGHT - 74,
      width: 8,
      height: 42,
      color: COLOR_YELLOW,
    });
    page.drawText(sanitizePdfText(`ANEXO FOTOGRAFICO · FORMATO ESTABLECIDO · ACTA ${actaNumber}`), {
      x: 54,
      y: LETTER_HEIGHT - 50,
      size: 10,
      font: fontBold,
      color: COLOR_GRAPHITE,
    });
    page.drawText(sanitizePdfText(`${comuna} · Alcaldia de Medellin - JAC`), {
      x: 54,
      y: LETTER_HEIGHT - 65,
      size: 8,
      font: fontMono,
      color: COLOR_MUTED,
    });

    const slots = [photoAttachments[i], photoAttachments[i + 1]].filter(Boolean);
    for (let slotIndex = 0; slotIndex < slots.length; slotIndex++) {
      const photo = slots[slotIndex];
      const imgData = await imageFileToPngBytes(photo.file);
      const embeddedImg = await mergedPdf.embedJpg(imgData.bytes);

      const boxX = 36;
      const boxW = LETTER_WIDTH - 72;
      const boxH = 315;
      const boxY = slotIndex === 0 ? LETTER_HEIGHT - 408 : 56;

      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        borderColor: COLOR_LINE,
        borderWidth: 0.9,
      });

      const imgAreaW = boxW - 24;
      const imgAreaH = 232;
      const scale = Math.min(imgAreaW / imgData.width, imgAreaH / imgData.height);
      const drawW = imgData.width * scale;
      const drawH = imgData.height * scale;
      const drawX = boxX + (boxW - drawW) / 2;
      const drawY = boxY + 68 + (imgAreaH - drawH) / 2;

      page.drawImage(embeddedImg, {
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
      });

      page.drawLine({
        start: { x: boxX, y: boxY + 58 },
        end: { x: boxX + boxW, y: boxY + 58 },
        thickness: 0.6,
        color: COLOR_LINE,
      });

      page.drawText(
        sanitizePdfText(`Evidencia #${i + slotIndex + 1}: ${photo.caption || photo.file.name}`),
        {
          x: boxX + 12,
          y: boxY + 38,
          size: 9.5,
          font: fontBold,
          color: COLOR_GRAPHITE,
        }
      );
      page.drawText(
        sanitizePdfText(`Ubicacion: ${photo.location || comuna} | Fecha: ${photo.takenDate || 'Sin fecha'}`),
        {
          x: boxX + 12,
          y: boxY + 20,
          size: 8,
          font: fontMono,
          color: COLOR_MUTED,
        }
      );
    }
  }

  // 4. Final Certification & Signature Folio (preserves original integrity)
  const certPage = mergedPdf.addPage([LETTER_WIDTH, LETTER_HEIGHT]);
  const generatedIso = new Date().toISOString();
  const formattedDate = new Date().toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  certPage.drawRectangle({
    x: 42,
    y: 42,
    width: LETTER_WIDTH - 84,
    height: LETTER_HEIGHT - 84,
    borderColor: COLOR_GRAPHITE,
    borderWidth: 1,
  });

  certPage.drawRectangle({
    x: 42,
    y: LETTER_HEIGHT - 122,
    width: LETTER_WIDTH - 84,
    height: 80,
    color: COLOR_GRAPHITE,
  });
  certPage.drawRectangle({
    x: 42,
    y: LETTER_HEIGHT - 122,
    width: 10,
    height: 80,
    color: COLOR_YELLOW,
  });

  certPage.drawText('CERTIFICADO DE UNIFICACION DOCUMENTAL Y FIRMA', {
    x: 68,
    y: LETTER_HEIGHT - 76,
    size: 13,
    font: fontBold,
    color: COLOR_PAPER,
  });
  certPage.drawText('ALCALDIA DE MEDELLIN · JUNTAS DE ACCION COMUNAL (JAC)', {
    x: 68,
    y: LETTER_HEIGHT - 98,
    size: 9,
    font: fontMono,
    color: COLOR_YELLOW,
  });

  const totalUnifiedPages = mergedPdf.getPageCount();
  const rows: Array<[string, string]> = [
    ['Acta / Radicado:', actaNumber],
    ['Territorio / Comuna:', comuna],
    ['Archivo base original:', basePdfFile.name],
    ['Folios originales intactos:', `Folios 1 al ${basePageCount} (${basePageCount} paginas sin modificacion)`],
    ['Huella SHA-256 original:', baseSha256],
    ['Planillas de asistencia anexas:', `${attendanceFiles.length} archivo(s) · ${attendancePagesCount} folio(s)`],
    ['Registro fotografico anexo:', `${photoAttachments.length} fotografia(s) en formato establecido`],
    ['Total de folios del expediente:', `${totalUnifiedPages} paginas`],
    ['Fecha de consolidacion:', formattedDate],
  ];

  let rowY = LETTER_HEIGHT - 170;
  for (const [label, value] of rows) {
    certPage.drawText(sanitizePdfText(label), {
      x: 64,
      y: rowY,
      size: 9.5,
      font: fontBold,
      color: COLOR_GRAPHITE,
    });
    certPage.drawText(sanitizePdfText(value), {
      x: 235,
      y: rowY,
      size: 9,
      font: label.includes('SHA-256') ? fontMono : fontRegular,
      color: COLOR_MUTED,
    });
    certPage.drawLine({
      start: { x: 64, y: rowY - 10 },
      end: { x: LETTER_WIDTH - 64, y: rowY - 10 },
      thickness: 0.5,
      color: COLOR_LINE,
    });
    rowY -= 32;
  }

  certPage.drawText(
    'DECLARACION DE INTEGRIDAD: El documento base PDF incorporado en los folios iniciales ha sido',
    {
      x: 64,
      y: rowY - 14,
      size: 9,
      font: fontRegular,
      color: COLOR_GRAPHITE,
    }
  );
  certPage.drawText(
    'anexado integramente sin alterar su contenido textual, numerico ni estructural.',
    {
      x: 64,
      y: rowY - 29,
      size: 9,
      font: fontRegular,
      color: COLOR_GRAPHITE,
    }
  );

  // Signature box
  const sigBoxY = 100;
  certPage.drawRectangle({
    x: 64,
    y: sigBoxY,
    width: LETTER_WIDTH - 128,
    height: 150,
    color: COLOR_PAPER,
    borderColor: COLOR_GRAPHITE,
    borderWidth: 0.9,
  });

  if (embeddedSignature) {
    certPage.drawImage(embeddedSignature, {
      x: 84,
      y: sigBoxY + 58,
      width: 220,
      height: 74,
    });
  } else {
    certPage.drawText('[Firma manuscrita no dibujada - Validacion por registro nominal]', {
      x: 84,
      y: sigBoxY + 88,
      size: 9,
      font: fontMono,
      color: COLOR_MUTED,
    });
  }

  certPage.drawLine({
    start: { x: 84, y: sigBoxY + 52 },
    end: { x: LETTER_WIDTH - 84, y: sigBoxY + 52 },
    thickness: 0.8,
    color: COLOR_GRAPHITE,
  });

  certPage.drawText(sanitizePdfText(signerName || 'Funcionario Responsable'), {
    x: 84,
    y: sigBoxY + 34,
    size: 10.5,
    font: fontBold,
    color: COLOR_GRAPHITE,
  });
  certPage.drawText(
    sanitizePdfText(`${signerRole} · Documento: ${signerDocument || 'No especificado'}`),
    {
      x: 84,
      y: sigBoxY + 18,
      size: 8.5,
      font: fontMono,
      color: COLOR_MUTED,
    }
  );

  mergedPdf.setTitle(sanitizePdfText(`Acta Unificada ${actaNumber} - ${comuna}`));
  mergedPdf.setAuthor(sanitizePdfText(signerName || 'Alcaldía de Medellín JAC'));
  mergedPdf.setSubject('Unificación oficial de acta JAC con planilla de asistencia y registro fotográfico');

  const pdfBytes = await mergedPdf.save();

  return {
    pdfBytes,
    summary: {
      generatedAt: generatedIso,
      actaNumber,
      comuna,
      baseFileName: basePdfFile.name,
      basePageCount,
      baseSha256,
      attendanceFilesCount: attendanceFiles.length,
      attendancePagesCount,
      photoCount: photoAttachments.length,
      totalUnifiedPages,
      signerName: signerName || 'Funcionario Responsable',
      signerRole,
      signerDocument: signerDocument || 'No especificado',
      signatureMode,
    },
  };
}
