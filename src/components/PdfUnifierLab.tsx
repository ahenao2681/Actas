import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  ImagePlus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { MEDELLIN_COMUNAS } from '../data/catalogData';
import { AttendanceAttachment, PhotoAttachment, UnifiedDossierSummary } from '../types';
import { exportDossierSummary } from '../utils/exportUtils';
import {
  computeSha256Hex,
  generateSampleAttendanceImageFile,
  generateSampleBaseActaPdf,
  inspectPdfPageCount,
  unifyAndSignActaPdf,
} from '../utils/pdfEngine';
import { SignaturePad } from './SignaturePad';

export interface UnifierPreset {
  comuna: string;
  role: string;
  signatureMode: 'certification-page' | 'stamp-last-page';
  formatCode?: string;
}

interface PdfUnifierLabProps {
  preset: UnifierPreset | null;
}

export function PdfUnifierLab({ preset }: PdfUnifierLabProps) {
  const [basePdfFile, setBasePdfFile] = useState<File | null>(null);
  const [basePageCount, setBasePageCount] = useState<number>(0);
  const [baseSha256, setBaseSha256] = useState<string>('');

  const [attendanceFiles, setAttendanceFiles] = useState<AttendanceAttachment[]>([]);
  const [photoAttachments, setPhotoAttachments] = useState<PhotoAttachment[]>([]);

  const [actaNumber, setActaNumber] = useState<string>('ACTA-042-2026');
  const [comuna, setComuna] = useState<string>('Comuna 13 - San Javier');
  const [signerName, setSignerName] = useState<string>('');
  const [signerRole, setSignerRole] = useState<string>('Secretario(a) JAC');
  const [signerDocument, setSignerDocument] = useState<string>('');
  const [signatureMode, setSignatureMode] = useState<'certification-page' | 'stamp-last-page'>(
    'certification-page'
  );
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [presetNotice, setPresetNotice] = useState<string | null>(null);

  const [unifiedBlobUrl, setUnifiedBlobUrl] = useState<string | null>(null);
  const [unifiedFileName, setUnifiedFileName] = useState<string>('');
  const [lastSummary, setLastSummary] = useState<UnifiedDossierSummary | null>(null);
  const [showPreviewFrame, setShowPreviewFrame] = useState<boolean>(false);

  useEffect(() => {
    if (!preset) return;
    setComuna(preset.comuna);
    setSignerRole(preset.role);
    setSignatureMode(preset.signatureMode);
    if (preset.formatCode) {
      setPresetNotice(`Parámetros cargados desde ficha técnica ${preset.formatCode}.`);
    }
  }, [preset]);

  useEffect(() => {
    return () => {
      if (unifiedBlobUrl) {
        URL.revokeObjectURL(unifiedBlobUrl);
      }
    };
  }, [unifiedBlobUrl]);

  const handleLoadBaseFile = async (file: File) => {
    setErrorMsg(null);
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('El acta principal debe ser un archivo PDF válido.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const [hash, pages] = await Promise.all([
        computeSha256Hex(buffer),
        inspectPdfPageCount(file),
      ]);
      setBasePdfFile(file);
      setBaseSha256(hash);
      setBasePageCount(pages);
    } catch {
      setErrorMsg('No fue posible leer el archivo PDF seleccionado. Verifique que no esté dañado o cifrado.');
    }
  };

  const handleLoadSampleActa = async () => {
    setErrorMsg(null);
    const sampleFile = await generateSampleBaseActaPdf();
    await handleLoadBaseFile(sampleFile);
  };

  const handleAttendanceUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const added: AttendanceAttachment[] = [];

    for (const file of Array.from(files)) {
      const lower = file.name.toLowerCase();
      const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower);
      if (!isPdf && !isImage) continue;

      try {
        const pageCount = isPdf ? await inspectPdfPageCount(file) : 1;
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          kind: isPdf ? 'pdf' : 'image',
          pageCount,
          previewUrl: isImage ? URL.createObjectURL(file) : undefined,
        });
      } catch {
        setErrorMsg(`No se pudo procesar la planilla ${file.name}.`);
      }
    }
    setAttendanceFiles((prev) => [...prev, ...added]);
  };

  const handleAddSampleAttendance = async () => {
    setErrorMsg(null);
    const sampleImg = await generateSampleAttendanceImageFile();
    setAttendanceFiles((prev) => [
      ...prev,
      {
        id: `${Date.now()}-sample-att`,
        file: sampleImg,
        kind: 'image',
        pageCount: 1,
        previewUrl: URL.createObjectURL(sampleImg),
      },
    ]);
  };

  const moveAttendance = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= attendanceFiles.length) return;
    setAttendanceFiles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeAttendance = (id: string) => {
    setAttendanceFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const today = new Date().toISOString().slice(0, 10);
    const added: PhotoAttachment[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(f.name))
      .map((file, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
        location: comuna,
        takenDate: today,
      }));
    setPhotoAttachments((prev) => [...prev, ...added]);
  };

  const handleAddSamplePhoto = async () => {
    setErrorMsg(null);
    try {
      const res = await fetch('/src/assets/images/catalog_evidencia_obra_1795278346750.jpg');
      if (!res.ok) throw new Error('Error al cargar muestra');
      const blob = await res.blob();
      const sampleFile = new File([blob], 'Evidencia_Asamblea_Comuna13.jpg', { type: 'image/jpeg' });
      setPhotoAttachments((prev) => [
        ...prev,
        {
          id: `${Date.now()}-sample-photo`,
          file: sampleFile,
          previewUrl: URL.createObjectURL(sampleFile),
          caption: 'Verificación de asamblea comunitaria y quórum en sede comunal',
          location: comuna,
          takenDate: new Date().toISOString().slice(0, 10),
        },
      ]);
    } catch {
      setErrorMsg('No se pudo cargar la fotografía de muestra.');
    }
  };

  const updatePhotoMeta = (
    id: string,
    field: 'caption' | 'location' | 'takenDate',
    value: string
  ) => {
    setPhotoAttachments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const removePhoto = (id: string) => {
    setPhotoAttachments((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const attendancePagesEstimate = attendanceFiles.reduce((acc, a) => acc + a.pageCount, 0);
  const photoPagesEstimate = Math.ceil(photoAttachments.length / 2);
  const totalPagesEstimate = basePageCount
    ? basePageCount + attendancePagesEstimate + photoPagesEstimate + 1
    : 0;

  const handleGenerateUnifiedPdf = async () => {
    setErrorMsg(null);
    if (!basePdfFile) {
      setErrorMsg('Cargue primero el acta principal en PDF o utilice el acta oficial de ejemplo.');
      return;
    }
    if (!signerName.trim()) {
      setErrorMsg('Ingrese el nombre completo del responsable que firma la consolidación.');
      return;
    }

    setIsProcessing(true);
    try {
      const { pdfBytes, summary } = await unifyAndSignActaPdf({
        basePdfFile,
        baseSha256,
        attendanceFiles,
        photoAttachments,
        signatureDataUrl,
        actaNumber: actaNumber.trim() || 'ACTA-SIN-RADICADO',
        comuna,
        signerName: signerName.trim(),
        signerRole,
        signerDocument: signerDocument.trim() || 'No registrado',
        signatureMode,
      });

      if (unifiedBlobUrl) {
        URL.revokeObjectURL(unifiedBlobUrl);
      }
      const blob = new Blob([pdfBytes.slice()], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const safeActa = (actaNumber.trim() || 'Acta_JAC').replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `Expediente_Unificado_${safeActa}.pdf`;

      setUnifiedBlobUrl(url);
      setUnifiedFileName(filename);
      setLastSummary(summary);
      setShowPreviewFrame(true);
    } catch (err) {
      console.error(err);
      setErrorMsg('Ocurrió un error al ensamblar el PDF. Verifique que los archivos adjuntos sean válidos.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section
      id="unificador"
      aria-labelledby="unifier-heading"
      className="py-14 lg:py-20 border-b border-[#101014]/15 bg-[#F4F2ED]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#101014]/15">
          <div>
            <p className="text-xs font-mono-tabular text-[#4A4A52] mb-2">
              01. Estación de consolidación PDF · Alcaldía de Medellín
            </p>
            <h2
              id="unifier-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#101014] tracking-tight text-balance"
            >
              Laboratorio de unificación y firma de actas
            </h2>
            <p className="mt-2.5 text-base text-[#3A3A42] max-w-[68ch]">
              Ensamble el PDF original del acta sin modificar su contenido, anexe planillas de asistencia y evidencias fotográficas en formato establecido, y genere el cierre firmado.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleLoadSampleActa}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-medium border border-[#101014] bg-[#EAE7DF] text-[#101014] hover:bg-[#e0dcd2] transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" aria-hidden="true" />
              <span>Cargar acta de ejemplo</span>
            </button>
          </div>
        </div>

        {presetNotice && (
          <div
            role="status"
            className="mt-6 px-4 py-3 bg-[#EAE7DF] border border-[#101014]/25 flex items-center justify-between gap-4 text-sm text-[#101014]"
          >
            <span>{presetNotice}</span>
            <button
              type="button"
              onClick={() => setPresetNotice(null)}
              className="text-xs font-mono-tabular underline cursor-pointer min-h-[36px] px-2"
            >
              Ocultar
            </button>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 px-4 py-3 bg-[#101014] text-[#F8C300] border border-[#101014] text-sm font-medium"
          >
            {errorMsg}
          </div>
        )}

        {/* Main Laboratory Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 columns: Steps 1, 2, 3 */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Acta Original */}
            <div className="bg-[#FFFFFF] border border-[#101014]/15 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-xs font-mono-tabular text-[#4A4A52]">
                    Paso 01 · Documento fuente inmutable
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#101014]">
                    Acta principal en PDF
                  </h3>
                </div>
                {basePdfFile && (
                  <span className="text-xs font-mono-tabular font-medium text-[#101014] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#101014]" aria-hidden="true" />
                    <span>{basePageCount} folio(s) intactos</span>
                  </span>
                )}
              </div>

              <label
                htmlFor="base-pdf-input"
                className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border border-dashed border-[#101014]/35 bg-[#F4F2ED] hover:bg-[#EAE7DF] transition-colors duration-150 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-[#101014] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-[#101014]">
                      {basePdfFile ? basePdfFile.name : 'Seleccionar archivo PDF del acta aprobada'}
                    </div>
                    <div className="text-xs text-[#4A4A52] mt-0.5">
                      Los folios originales se copian directamente sin rasterizar ni alterar texto.
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#101014] text-[#F4F2ED] whitespace-nowrap shrink-0">
                  Examinar PDF
                </span>
                <input
                  id="base-pdf-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLoadBaseFile(file);
                    e.target.value = '';
                  }}
                />
              </label>

              {baseSha256 && (
                <div className="mt-4 pt-3 border-t border-[#101014]/10 text-xs font-mono-tabular text-[#4A4A52] break-all">
                  <strong className="text-[#101014]">Huella SHA-256 original:</strong> {baseSha256}
                </div>
              )}
            </div>

            {/* Step 2: Planillas de Asistencia */}
            <div className="bg-[#FFFFFF] border border-[#101014]/15 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-xs font-mono-tabular text-[#4A4A52]">
                    Paso 02 · Soporte de quórum y firmas
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#101014]">
                    Planillas de asistencia
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddSampleAttendance}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium border border-[#101014]/25 bg-[#EAE7DF] text-[#101014] hover:bg-[#e0dcd2] transition-colors duration-150 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Anexar planilla de ejemplo</span>
                  </button>
                  <label
                    htmlFor="attendance-input"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold bg-[#101014] text-[#F4F2ED] hover:bg-[#2A2A32] transition-colors duration-150 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adjuntar planillas</span>
                    <input
                      id="attendance-input"
                      type="file"
                      multiple
                      accept="application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg"
                      className="sr-only"
                      onChange={(e) => {
                        handleAttendanceUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {attendanceFiles.length === 0 ? (
                <p className="text-sm text-[#4A4A52] py-4 border-t border-[#101014]/10">
                  Aún no hay planillas cargadas. Puede adjuntar archivos PDF multipágina o fotografías/escaneos (JPG, PNG) de las listas firmadas.
                </p>
              ) : (
                <ul className="divide-y divide-[#101014]/12 border-t border-[#101014]/12">
                  {attendanceFiles.map((att, idx) => (
                    <li
                      key={att.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-[#101014] truncate">
                          {idx + 1}. {att.file.name}
                        </div>
                        <div className="text-xs font-mono-tabular text-[#4A4A52]">
                          {att.kind === 'pdf' ? 'Documento PDF' : 'Imagen escaneada'} · {att.pageCount} folio(s)
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveAttendance(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Subir orden de ${att.file.name}`}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#101014]/20 text-[#101014] disabled:opacity-35 hover:bg-[#EAE7DF] cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveAttendance(idx, 1)}
                          disabled={idx === attendanceFiles.length - 1}
                          aria-label={`Bajar orden de ${att.file.name}`}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#101014]/20 text-[#101014] disabled:opacity-35 hover:bg-[#EAE7DF] cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAttendance(att.id)}
                          aria-label={`Eliminar planilla ${att.file.name}`}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#101014]/20 text-[#101014] hover:bg-[#101014] hover:text-[#F4F2ED] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Step 3: Evidencia Fotográfica */}
            <div className="bg-[#FFFFFF] border border-[#101014]/15 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-xs font-mono-tabular text-[#4A4A52]">
                    Paso 03 · Retícula institucional (2 fotos por folio)
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#101014]">
                    Registro fotográfico anexo
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddSamplePhoto}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium border border-[#101014]/25 bg-[#EAE7DF] text-[#101014] hover:bg-[#e0dcd2] transition-colors duration-150 cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cargar foto de ejemplo</span>
                  </button>
                  <label
                    htmlFor="photos-input"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold bg-[#101014] text-[#F4F2ED] hover:bg-[#2A2A32] transition-colors duration-150 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adjuntar fotos</span>
                    <input
                      id="photos-input"
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg"
                      className="sr-only"
                      onChange={(e) => {
                        handlePhotoUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {photoAttachments.length === 0 ? (
                <p className="text-sm text-[#4A4A52] py-4 border-t border-[#101014]/10">
                  Las fotografías adjuntas se ordenan automáticamente de a dos por página Carta con su pie descriptivo, comuna y fecha sin distorsionar la proporción.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#101014]/12">
                  {photoAttachments.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="border border-[#101014]/15 bg-[#F4F2ED] p-3 flex flex-col gap-2.5"
                    >
                      <div className="relative aspect-[4/3] bg-[#EAE7DF] overflow-hidden border border-[#101014]/10">
                        <img
                          src={photo.previewUrl}
                          alt={photo.caption || `Evidencia fotográfica ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular text-[#4A4A52]">
                        <span>Evidencia #{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label={`Eliminar fotografía ${index + 1}`}
                          className="inline-flex items-center gap-1 text-[#101014] hover:underline min-h-[36px] px-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Quitar</span>
                        </button>
                      </div>

                      <div>
                        <label
                          htmlFor={`caption-${photo.id}`}
                          className="block text-xs font-medium text-[#101014] mb-1"
                        >
                          Descripción de evidencia
                        </label>
                        <input
                          id={`caption-${photo.id}`}
                          type="text"
                          value={photo.caption}
                          onChange={(e) => updatePhotoMeta(photo.id, 'caption', e.target.value)}
                          className="w-full min-h-[40px] px-2.5 py-1.5 text-sm bg-[#FFFFFF] border border-[#101014]/25 text-[#101014]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor={`loc-${photo.id}`}
                            className="block text-xs font-medium text-[#101014] mb-1"
                          >
                            Sector / Comuna
                          </label>
                          <input
                            id={`loc-${photo.id}`}
                            type="text"
                            value={photo.location}
                            onChange={(e) => updatePhotoMeta(photo.id, 'location', e.target.value)}
                            className="w-full min-h-[40px] px-2 py-1 text-xs bg-[#FFFFFF] border border-[#101014]/25 text-[#101014]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`date-${photo.id}`}
                            className="block text-xs font-medium text-[#101014] mb-1"
                          >
                            Fecha
                          </label>
                          <input
                            id={`date-${photo.id}`}
                            type="date"
                            value={photo.takenDate}
                            onChange={(e) => updatePhotoMeta(photo.id, 'takenDate', e.target.value)}
                            className="w-full min-h-[40px] px-2 py-1 text-xs font-mono-tabular bg-[#FFFFFF] border border-[#101014]/25 text-[#101014]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 columns: Step 4 (Signature & Parameters) + Consolidation Console */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#101014]/15 p-6 space-y-4">
              <div>
                <span className="text-xs font-mono-tabular text-[#4A4A52]">
                  Paso 04 · Datos de radicado y firma
                </span>
                <h3 className="font-display text-lg font-semibold text-[#101014]">
                  Certificación y firma responsable
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="acta-number" className="block text-sm font-medium text-[#101014] mb-1">
                    Número de acta
                  </label>
                  <input
                    id="acta-number"
                    type="text"
                    value={actaNumber}
                    onChange={(e) => setActaNumber(e.target.value)}
                    placeholder="Ej. ACTA-042-2026"
                    className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                  />
                </div>

                <div>
                  <label htmlFor="comuna-select" className="block text-sm font-medium text-[#101014] mb-1">
                    Comuna o corregimiento
                  </label>
                  <select
                    id="comuna-select"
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
              </div>

              <div>
                <label htmlFor="signer-name" className="block text-sm font-medium text-[#101014] mb-1">
                  Nombre completo del firmante *
                </label>
                <input
                  id="signer-name"
                  type="text"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Ej. Carlos Arturo Henao Vélez"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signer-role" className="block text-sm font-medium text-[#101014] mb-1">
                    Cargo institucional
                  </label>
                  <select
                    id="signer-role"
                    value={signerRole}
                    onChange={(e) => setSignerRole(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                  >
                    <option value="Secretario(a) JAC">Secretario(a) JAC</option>
                    <option value="Presidente JAC">Presidente JAC</option>
                    <option value="Profesional Alcaldía de Medellín">Profesional Alcaldía de Medellín</option>
                    <option value="Coordinador Territorial">Coordinador Territorial</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="signer-doc" className="block text-sm font-medium text-[#101014] mb-1">
                    Cédula / Registro
                  </label>
                  <input
                    id="signer-doc"
                    type="text"
                    value={signerDocument}
                    onChange={(e) => setSignerDocument(e.target.value)}
                    placeholder="Ej. CC 71.644.210"
                    className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-[#F4F2ED] border border-[#101014]/25 text-[#101014]"
                  />
                </div>
              </div>

              <fieldset className="pt-2">
                <legend className="text-sm font-medium text-[#101014] mb-2">
                  Ubicación de la firma en el expediente
                </legend>
                <div className="space-y-2">
                  <label className="flex items-start gap-2.5 p-2.5 border border-[#101014]/15 bg-[#F4F2ED] cursor-pointer">
                    <input
                      type="radio"
                      name="signature-mode"
                      checked={signatureMode === 'certification-page'}
                      onChange={() => setSignatureMode('certification-page')}
                      className="mt-1"
                    />
                    <span className="text-sm text-[#101014]">
                      Hoja final de certificación y firma (recomendado — cero alteración visual en los folios del acta).
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 p-2.5 border border-[#101014]/15 bg-[#F4F2ED] cursor-pointer">
                    <input
                      type="radio"
                      name="signature-mode"
                      checked={signatureMode === 'stamp-last-page'}
                      onChange={() => setSignatureMode('stamp-last-page')}
                      className="mt-1"
                    />
                    <span className="text-sm text-[#101014]">
                      Estampar bloque de firma en última página del acta + hoja final de certificación.
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="pt-2">
                <SignaturePad signerName={signerName} onSignatureChange={setSignatureDataUrl} />
              </div>
            </div>

            {/* Dark Graphite Consolidation Summary & Export Console (30% structural contrast) */}
            <div className="bg-[#101014] text-[#F4F2ED] p-6 border border-[#101014]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F4F2ED]/15">
                <h3 className="font-display text-lg font-semibold text-[#F4F2ED]">
                  Resumen de ensamblaje PDF
                </h3>
                <span className="text-xs font-mono-tabular text-[#F8C300]">
                  Formato Carta
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#C8C5BC]">Folios de acta original</dt>
                  <dd className="font-mono-tabular font-medium">{basePageCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#C8C5BC]">Folios de planillas anexas</dt>
                  <dd className="font-mono-tabular font-medium">{attendancePagesEstimate}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#C8C5BC]">Folios fotográficos (2 por hoja)</dt>
                  <dd className="font-mono-tabular font-medium">{photoPagesEstimate}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#C8C5BC]">Hoja de certificación y firma</dt>
                  <dd className="font-mono-tabular font-medium">{basePageCount ? 1 : 0}</dd>
                </div>
                <div className="pt-3 border-t border-[#F4F2ED]/20 flex items-center justify-between gap-4 text-base font-semibold">
                  <dt>Total estimado del expediente</dt>
                  <dd className="font-mono-tabular text-[#F8C300]">{totalPagesEstimate} folios</dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleGenerateUnifiedPdf}
                className="mt-6 w-full min-h-[48px] px-5 py-3 bg-[#F8C300] text-[#101014] font-semibold text-base hover:bg-[#e5b300] disabled:opacity-60 transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                <span>{isProcessing ? 'Consolidando expediente...' : 'Unificar y firmar PDF'}</span>
              </button>

              {unifiedBlobUrl && lastSummary && (
                <div className="mt-5 pt-5 border-t border-[#F4F2ED]/20 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-[#F8C300] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Expediente unificado ({lastSummary.totalUnifiedPages} páginas) listo.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={unifiedBlobUrl}
                      download={unifiedFileName}
                      className="min-h-[44px] px-4 py-2 bg-[#F4F2ED] text-[#101014] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#EAE7DF] transition-colors"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Descargar PDF</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => exportDossierSummary(lastSummary)}
                      className="min-h-[44px] px-4 py-2 border border-[#F4F2ED]/35 text-[#F4F2ED] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#F4F2ED]/10 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Exportar resumen</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPreviewFrame((prev) => !prev)}
                    className="w-full min-h-[44px] px-4 py-2 border border-[#F4F2ED]/25 text-xs font-mono-tabular text-[#C8C5BC] hover:text-[#F4F2ED] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {showPreviewFrame ? 'Ocultar visor previo del PDF' : 'Mostrar visor previo del PDF'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Inline PDF Preview Stage */}
        {unifiedBlobUrl && showPreviewFrame && (
          <div className="mt-10 bg-[#FFFFFF] border border-[#101014]">
            <div className="px-5 py-3.5 bg-[#101014] text-[#F4F2ED] flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-medium">
                Vista previa del PDF unificado: <span className="font-mono-tabular text-[#F8C300]">{unifiedFileName}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewFrame(false)}
                className="min-h-[36px] px-3 text-xs font-mono-tabular border border-[#F4F2ED]/30 hover:bg-[#F4F2ED]/10 cursor-pointer"
              >
                Cerrar vista previa
              </button>
            </div>
            <iframe
              src={unifiedBlobUrl}
              title="Vista previa del acta unificada en PDF"
              className="w-full h-[640px] bg-[#EAE7DF]"
            />
          </div>
        )}
      </div>
    </section>
  );
}
