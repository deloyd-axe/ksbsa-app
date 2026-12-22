import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { FramedContext } from '../lib/framed';

const FRAME_W = 420;
const FRAME_H = 864;
// Screen cut-out measured from the frame artwork (210 × 432 source).
const SCREEN = {
  left: 10 / 210,
  top: 8 / 432,
  width: 189 / 210,
  height: 413 / 432,
} as const;
const LOGICAL_W = 393;
const LOGICAL_H = 852;

const SCREEN_W = FRAME_W * SCREEN.width;
const SCREEN_H = FRAME_H * SCREEN.height;
const INNER_SCALE = Math.min(SCREEN_W / LOGICAL_W, SCREEN_H / LOGICAL_H);

export function DeviceStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => {
      const rect = el.getBoundingClientRect();
      const next = Math.min(1, (rect.height - 40) / FRAME_H, (rect.width - 40) / FRAME_W);
      setScale(Math.max(0.45, next));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={stageRef} className="device-stage">
      <div
        className="device-frame"
        style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})` }}
      >
        <div
          className="device-screen"
          style={{
            left: `${SCREEN.left * 100}%`,
            top: `${SCREEN.top * 100}%`,
            width: `${SCREEN.width * 100}%`,
            height: `${SCREEN.height * 100}%`,
          }}
        >
          <div
            className="device-viewport"
            style={{
              width: LOGICAL_W,
              height: LOGICAL_H,
              transform: `scale(${INNER_SCALE})`,
            }}
          >
            <FramedContext.Provider value={true}>{children}</FramedContext.Provider>
          </div>
        </div>
        <img src="/device/frame.png" alt="" aria-hidden="true" className="device-frame-img" />
      </div>
    </div>
  );
}

export function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span className="status-time">9:41</span>
      <span className="status-icons">
        <Signal size={15} strokeWidth={2.2} />
        <Wifi size={15} strokeWidth={2.2} />
        <BatteryFull size={21} strokeWidth={1.6} />
      </span>
    </div>
  );
}

export function HomeIndicator() {
  return <div className="home-indicator" aria-hidden="true" />;
}

export const framedOffsets = {
  '--safe-top': '64px',
  '--safe-bottom': '20px',
} as CSSProperties;

export function useStableTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
