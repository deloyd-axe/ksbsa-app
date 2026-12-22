import { useEffect, useMemo, useState } from 'react';

interface ExamWatermarkProps {
  studentName: string;
  referenceNumber?: string;
  attemptNumber: number;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function watermarkTint(): string {
  const root = document.documentElement;
  const forced = root.getAttribute('data-theme');
  const dark =
    forced === 'dark' ||
    forced === 'dark-b' ||
    (forced !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return dark ? 'rgba(127, 176, 255, 0.07)' : 'rgba(0, 74, 173, 0.055)';
}

// Subtle, shifting diagonal watermark identifying the active student on any
// screenshot or external-camera photo without interfering with reading or tapping.
export function ExamWatermark({
  studentName,
  referenceNumber,
  attemptNumber,
}: ExamWatermarkProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((prev) => prev + 1), 25_000);
    return () => window.clearInterval(id);
  }, []);

  const { backgroundImage, offsetX, offsetY } = useMemo(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const cleanName = studentName.trim().slice(0, 28).toUpperCase();
    const idPart = referenceNumber?.trim()
      ? referenceNumber.trim().toUpperCase()
      : `ATTEMPT ${attemptNumber}`;
    const line1 = escapeXml(`${cleanName} · ${idPart}`);
    const line2 = escapeXml(`KSBSA QUIZ · ${hh}:${mm}`);
    const fill = watermarkTint();

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <g transform="translate(160 100) rotate(-24)" font-family="Onest, system-ui, sans-serif" font-weight="700" text-anchor="middle" fill="${fill}">
        <text x="0" y="-4" font-size="12" letter-spacing="1.2">${line1}</text>
        <text x="0" y="14" font-size="10" letter-spacing="1.4">${line2}</text>
      </g>
    </svg>`;

    return {
      backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
      offsetX: `${(tick * 47) % 160}px`,
      offsetY: `${(tick * 31) % 100}px`,
    };
  }, [studentName, referenceNumber, attemptNumber, tick]);

  return (
    <div
      aria-hidden="true"
      className="exam-watermark"
      style={{
        backgroundImage,
        backgroundRepeat: 'repeat',
        backgroundPosition: `${offsetX} ${offsetY}`,
      }}
    />
  );
}
