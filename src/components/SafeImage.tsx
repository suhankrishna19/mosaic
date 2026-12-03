import { useEffect, useState } from "react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  fallbackIcon = "spa",
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-surface-container-high to-surface-container flex flex-col items-center justify-center text-primary/70 p-1 text-center"
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[22px]">{fallbackIcon}</span>
        {fallbackLabel && (
          <span className="text-[9px] font-label-sm leading-tight mt-0.5 truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
