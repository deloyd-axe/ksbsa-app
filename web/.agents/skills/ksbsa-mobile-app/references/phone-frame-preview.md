# Phone-Frame Preview (Desktop Presentation)

When the user supplies phone-frame artwork, render the app inside it on desktop and full-screen on phones. The same React tree serves both.

## 1. Measure the frame PNG

Frames exported from design tools have a transparent screen cut-out. Measure it once with PIL instead of guessing:

```python
from PIL import Image
im = Image.open('phone-frame.png').convert('RGBA')
w, h = im.size
px = im.load()
spans = {}
for y in range(h):
    if px[w // 2, y][3] < 8:                      # interior transparent row
        x0 = w // 2
        while x0 > 0 and px[x0 - 1, y][3] < 8: x0 -= 1
        x1 = w // 2
        while x1 < w - 1 and px[x1 + 1, y][3] < 8: x1 += 1
        spans[y] = (x0, x1)
rows = sorted(spans)
left = min(s[0] for s in spans.values())
right = max(s[1] for s in spans.values())
print('frame', w, h, 'screen', left, rows[0], right - left + 1, rows[-1] - rows[0] + 1)
# Dynamic island: opaque pixels inside the screen near the top
```

Use the result as percentages of the frame size: `left/210`, `top/8/432`, `width/189/210`, `height/413/432` for a 210×432 source. Keep the PNG in `public/device/frame.png`.

Screen radius: measure where the transparent span narrows near the top; for a 210px-wide frame it is about 24px, i.e. 48px at a 420px frame width. Match it on the screen container so the app is clipped by the same curve as the artwork.

## 2. DeviceStage component

- Frame box: 420×864 CSS px (exact 210:432 double). Screen insets from step 1.
- Logical app viewport: 393×852. Scale it into the screen: `innerScale = min(screenW / 393, screenH / 852)`. Centring the scaled child leaves a couple of px top/bottom, which the frame bezel hides.
- Fit the whole phone into the stage: `scale = min(1, (stageH - 40) / 864, (stageW - 40) / 420)` via a ResizeObserver, applied to `.device-frame`.
- Layer order: `.device-screen` (overflow hidden, radius 48px, paper background) → `.device-viewport` (393×852, `transform: scale(innerScale)`) → app; then the frame `<img>` absolutely over everything with `pointer-events: none; z-index: 50`. The frame PNG's dynamic island stays on top of the app naturally.
- Provide framed state through context (`FramedContext`) so the app can render the status bar / home indicator and override safe-area variables.

```tsx
export function DeviceStage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stageRef.current; if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      setScale(Math.max(0.45, Math.min(1, (r.height - 40) / 864, (r.width - 40) / 420)));
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={stageRef} className="device-stage">
      <div className="device-frame" style={{ width: 420, height: 864, transform: `scale(${scale})` }}>
        <div className="device-screen" style={{ left: '4.76%', top: '1.85%', width: '90%', height: '95.6%' }}>
          <div className="device-viewport" style={{ width: 393, height: 852, transform: `scale(0.9618)` }}>
            <FramedContext.Provider value={true}>{children}</FramedContext.Provider>
          </div>
        </div>
        <img src="/device/frame.png" alt="" aria-hidden className="device-frame-img" />
      </div>
    </div>
  );
}
```

## 3. CSS pieces

```css
.device-stage { min-height: 100dvh; display: flex; align-items: center; justify-content: center; background: var(--stage); overflow: hidden; }
.device-frame { position: relative; flex: none; transform-origin: center center; }
.device-screen { position: absolute; overflow: hidden; border-radius: 48px; background: var(--paper); display: flex; align-items: center; justify-content: center; }
.device-viewport { flex: none; transform-origin: center center; overflow: hidden; }
.device-frame-img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; user-select: none; z-index: 50; }
.app-root { position: relative; display: flex; flex-direction: column; height: 100dvh; overflow: hidden; }
.device-viewport .app-root { width: 393px; height: 852px; }
```

## 4. Status bar and home indicator (framed only)

- The island in the artwork sits around y=16–33 of a 432px frame → its centre is 48px from the top of the logical screen. Give the drawn status bar height 64px with `padding: 32px 26px 0` and centre the time (left) and signal/wifi/battery (right) in that row.
- Home indicator: 134×5 pill, 8px from the bottom, centred, `z-index: 80` (above sheets).
- Framed safe areas: set `--safe-top: 64px; --safe-bottom: 20px` inline on `.app-root`. On phones, tokens fall back to `env(safe-area-inset-*)`.

## 5. Full-screen on phones and tablets

- Media query breakpoint for framing: `(min-width: 820px) and (min-height: 620px)`. Add `?mobile` to force the phone layout for testing.
- Non-framed wrapper: `<div className="mobile-stage"><div className="mobile-viewport"><App/></div></div>` with
  `.mobile-stage { height: 100dvh; display: flex; justify-content: center; background: var(--stage); overflow: hidden; }`
  `.mobile-viewport { width: min(100vw, 480px); height: 100%; overflow: hidden; transform: translateZ(0); }`
  `.mobile-viewport .app-root { height: 100%; width: 100%; }`
- The `translateZ(0)` is doing real work: it creates a containing block for every `position: fixed` child (sheets, docks, toasts), so on a 768px tablet the app caps at 480px and modals stay inside that column instead of stretching to the viewport.

## 6. Verify frame alignment

In the browser, compare `document.querySelector('.device-screen').getBoundingClientRect()` with the frame image and check that the app corners sit inside the bezel, the time clears the island, and the home indicator sits above the bottom bezel. Test one short window (e.g. 1280×700) to confirm the ResizeObserver scales the frame instead of clipping it.
