interface FileTypeIconProps {
  extension?: string;
  size?: number;
  className?: string;
}

type FileKind = 'pdf' | 'word' | 'ppt' | 'other';

function resolveFileKind(extension?: string): FileKind {
  const raw = (extension || '').trim().toLowerCase();
  if (raw === 'pdf') return 'pdf';
  if (raw === 'doc' || raw === 'docx') return 'word';
  if (raw === 'ppt' || raw === 'pptx') return 'ppt';
  return 'other';
}

export function FileTypeIcon({ extension, size = 36, className = '' }: FileTypeIconProps) {
  const kind = resolveFileKind(extension);
  const style = { width: size, height: size };

  if (kind === 'word') {
    return (
      <span
        role="img"
        aria-label="Word document"
        title="Word document"
        style={style}
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="9" y="3" width="20" height="26" rx="2.5" fill="#2B7CD3" />
          <path d="M9 10h20v6H9z" fill="#1F6EC4" />
          <path d="M9 16h20v6H9z" fill="#185ABD" />
          <path d="M9 22h20v4.5a2.5 2.5 0 0 1-2.5 2.5H11.5A2.5 2.5 0 0 1 9 26.5V22z" fill="#103F91" />
          <rect x="3" y="8" width="16" height="16" rx="2.5" fill="#185ABD" />
          <path
            d="M6.8 11.7h1.9l1.2 5.4 1.3-5.4h1.7l1.3 5.4 1.2-5.4h1.9l-2.1 8.6h-1.8l-1.3-5.1-1.3 5.1H8.9l-2.1-8.6z"
            fill="#FFFFFF"
          />
        </svg>
      </span>
    );
  }

  if (kind === 'ppt') {
    return (
      <span
        role="img"
        aria-label="PowerPoint presentation"
        title="PowerPoint presentation"
        style={style}
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="19" cy="16" r="11" fill="#F37B54" />
          <path d="M19 5a11 11 0 0 1 11 11H19V5z" fill="#ED6C47" />
          <path d="M19 16h11a11 11 0 0 1-11 11V16z" fill="#C43E1C" />
          <rect x="3" y="8" width="16" height="16" rx="2.5" fill="#C43E1C" />
          <path
            d="M8.1 11.5h3.5c2 0 3.2 1.1 3.2 2.9 0 1.8-1.2 3-3.3 3H10v3.1H8.1v-9zm3.3 4.3c.9 0 1.5-.5 1.5-1.4 0-.9-.6-1.3-1.5-1.3H10v2.7h1.4z"
            fill="#FFFFFF"
          />
        </svg>
      </span>
    );
  }

  if (kind === 'pdf') {
    return (
      <span
        role="img"
        aria-label="PDF document"
        title="PDF document"
        style={style}
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M7 3h13l7 7v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#D93025" />
          <path d="M20 3l7 7h-5a2 2 0 0 1-2-2V3z" fill="#F28B82" />
          <rect x="3" y="15" width="22" height="9" rx="2" fill="#A50E0E" />
          <text
            x="14"
            y="21.9"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="6.8"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="0.4"
          >
            PDF
          </text>
        </svg>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label="Document"
      title="Document"
      style={style}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
    >
      <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
        <path d="M7 3h13l7 7v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#6E6C64" />
        <path d="M20 3l7 7h-5a2 2 0 0 1-2-2V3z" fill="#B5B2AA" />
        <rect x="9" y="15" width="14" height="2" rx="1" fill="#FFFFFF" />
        <rect x="9" y="19.5" width="10" height="2" rx="1" fill="#FFFFFF" opacity="0.85" />
      </svg>
    </span>
  );
}
