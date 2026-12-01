import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentColor?: string;
  surfaceColor?: string;
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  accentColor = '#D9681F',
  surfaceColor = '#F3ECE2',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = isSafeMediaUrl(src) ? src : '';

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
        style={{
          background: `linear-gradient(135deg, ${surfaceColor} 0%, #FFFFFF 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
          style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
        >
          <ImageIcon className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium opacity-80 max-w-[22ch]">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
