import { useState } from 'react';
import { FileText } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Registro documental',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EAE7DF] text-[#101014] border border-[#101014]/15 p-6 text-center ${className}`}
      >
        <FileText className="w-8 h-8 mb-2 text-[#101014]/70" aria-hidden="true" />
        <span className="text-sm font-medium text-[#101014]">{fallbackTitle}</span>
        <span className="text-xs text-[#4A4A52] mt-1 font-mono-tabular">Archivo visual institucional</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
