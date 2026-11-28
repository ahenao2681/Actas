import { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool } from 'lucide-react';

interface SignaturePadProps {
  signerName: string;
  onSignatureChange: (dataUrl: string | null) => void;
}

export function SignaturePad({ signerName, onSignatureChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#101014';
      }
    }
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasStroke) setHasStroke(true);
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas && hasStroke) {
      onSignatureChange(canvas.toDataURL('image/png'));
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onSignatureChange(null);
  };

  const applyInstitutionalRubric = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.strokeStyle = '#101014';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    const w = rect.width || 360;
    const h = rect.height || 130;
    ctx.moveTo(w * 0.14, h * 0.62);
    ctx.bezierCurveTo(w * 0.22, h * 0.24, w * 0.31, h * 0.78, w * 0.39, h * 0.42);
    ctx.bezierCurveTo(w * 0.46, h * 0.18, w * 0.52, h * 0.72, w * 0.62, h * 0.48);
    ctx.bezierCurveTo(w * 0.69, h * 0.34, w * 0.77, h * 0.58, w * 0.86, h * 0.44);
    ctx.moveTo(w * 0.18, h * 0.74);
    ctx.quadraticCurveTo(w * 0.52, h * 0.68, w * 0.84, h * 0.71);
    ctx.stroke();

    const label = (signerName || 'Funcionario JAC').trim();
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = '#2A2A32';
    ctx.fillText(label, w * 0.16, h * 0.88);
    ctx.restore();

    setHasStroke(true);
    onSignatureChange(canvas.toDataURL('image/png'));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="signature-canvas" className="text-sm font-medium text-[#101014]">
          Trazo de firma manuscrita
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={applyInstitutionalRubric}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium border border-[#101014]/25 bg-[#EAE7DF] text-[#101014] hover:bg-[#e0dcd2] transition-colors duration-150 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Generar rúbrica de prueba</span>
          </button>
          <button
            type="button"
            onClick={clearSignature}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium border border-[#101014]/25 bg-[#F4F2ED] text-[#101014] hover:bg-[#EAE7DF] transition-colors duration-150 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      <div className="relative bg-[#FFFFFF] border border-[#101014]/25">
        <canvas
          id="signature-canvas"
          ref={canvasRef}
          aria-label="Área de dibujo para firma manuscrita"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="w-full h-[140px] touch-none cursor-crosshair block"
        />
        {!hasStroke && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-mono-tabular text-[#4A4A52]">
            Dibuje su firma aquí con cursor o pantalla táctil
          </div>
        )}
        <div className="pointer-events-none absolute left-4 right-4 bottom-5 border-b border-dashed border-[#101014]/25" />
      </div>
    </div>
  );
}
