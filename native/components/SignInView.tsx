import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Circle, Defs, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONT, useTheme } from '../lib/theme';

const SLIDE_MS = 4800;
const SLIDES = 3;
const BLUE = '#004AAD';
const DISC = '#0B3E8C';
/** Everything below is authored at the preview's 393-px design width, then scaled to the phone. */
const DESIGN_W = 393;

const LOGO_WHITE = require('../assets/images/ksb-logo-horizontal-white.png');
const PORTRAIT = require('../assets/images/vp-portrait.png');
const STUDENT = require('../assets/images/auth-student.webp');
const SHEET = require('../assets/images/auth-sheet.webp');
const PAPERS = require('../assets/images/auth-papers.webp');

/** Four-point light spark (same path as the web deck). */
function Spark({ size, style }: { size: number; style?: object }) {
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 0c.62 6.9 4.48 10.76 12 12-7.52 1.24-11.38 5.1-12 12-.62-6.9-4.48-10.76-12-12C7.52 10.76 11.38 6.9 12 0Z"
          fill="#FFFFFF"
        />
      </Svg>
    </View>
  );
}

/** Bright light art: radial glow + ray burst fading at the rim (mirrors `.auth-burst`). */
function Burst({ size, style }: { size: number; style?: object }) {
  const c = size / 2;
  const rays = [];
  for (let i = 0; i < 33; i += 1) {
    const a = ((8 + i * 11) * Math.PI) / 180;
    rays.push(
      <Line
        key={i}
        x1={c + Math.cos(a) * size * 0.03}
        y1={c + Math.sin(a) * size * 0.03}
        x2={c + Math.cos(a) * size * 0.5}
        y2={c + Math.sin(a) * size * 0.5}
        stroke="#FFFFFF"
        strokeOpacity={0.3}
        strokeWidth={Math.max(1.4, size * 0.006)}
      />,
    );
  }
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="ksb-fade" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={BLUE} stopOpacity={0} />
            <Stop offset="0.44" stopColor={BLUE} stopOpacity={0.72} />
            <Stop offset="0.74" stopColor={BLUE} stopOpacity={1} />
          </RadialGradient>
          <RadialGradient id="ksb-glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.32} />
            <Stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {rays}
        <Circle cx={c} cy={c} r={c} fill="url(#ksb-fade)" />
        <Circle cx={c} cy={c} r={c} fill="url(#ksb-glow)" />
      </Svg>
    </View>
  );
}

/** Poster arc motif: 3 concentric ring outlines. */
function Rings({ size, style }: { size: number; style?: object }) {
  const c = size / 2;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={c - 0.5} stroke="#FFFFFF" strokeOpacity={0.32} strokeWidth={1} fill="none" />
        <Circle cx={c} cy={c} r={c - 34} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1} fill="none" />
        <Circle cx={c} cy={c} r={c - 68} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1} fill="none" />
      </Svg>
    </View>
  );
}

function GoogleMark() {
  return (
    <Svg width={14} height={14} viewBox="0 0 18 18">
      <Path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z" />
      <Path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
      <Path fill="#FBBC05" d="M3.96 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33Z" />
      <Path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z" />
    </Svg>
  );
}

interface SignInViewProps {
  busy: boolean;
  error: string;
  onGoogle: () => void;
  onWhatsApp: () => void;
  onEmail: () => void;
}

/**
 * Native sign-in gate — the same three editorial slides the preview shows,
 * authored in the preview's 393-px design space and scaled uniformly to the
 * phone's width so the deck keeps its exact composition on every device.
 * Swipeable (paging ScrollView) and auto-advancing; Google runs in the system
 * auth tab and the session returns on `ksbsa://auth`.
 */
export function SignInView({ busy, error, onGoogle, onWhatsApp, onEmail }: SignInViewProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: windowW } = useWindowDimensions();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [slide, setSlide] = useState(0);
  const [stage, setStage] = useState({ w: DESIGN_W, h: 0 });
  const [root, setRoot] = useState({ w: windowW, h: 0 });
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');

  const scale = root.w > 0 ? root.w / DESIGN_W : 1;
  const designH = root.h > 0 ? root.h / scale : 0;
  // Device insets in design pixels (the page itself is scaled, so 1 design px = scale dp).
  const safeTop = insets.top / scale;
  const safeBottom = insets.bottom / scale;

  useEffect(() => {
    if (stage.h <= 0) return;
    const timer = setTimeout(() => {
      const next = (slide + 1) % SLIDES;
      scrollRef.current?.scrollTo({ x: next * stage.w, animated: true });
      setSlide(next);
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [slide, stage.h, stage.w]);

  const goTo = (index: number) => {
    scrollRef.current?.scrollTo({ x: index * stage.w, animated: true });
    setSlide(index);
  };

  const onRootLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0 && (width !== root.w || height !== root.h)) setRoot({ w: width, h: height });
  };

  const onStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0 && (width !== stage.w || height !== stage.h)) setStage({ w: width, h: height });
  };

  const SW = stage.w;
  const H = stage.h;
  const isSignup = mode === 'signup';

  const portraitH = H * 0.7;
  const portraitW = portraitH * (369 / 538);
  const studentH = H * 0.725;
  const studentW = studentH * (662 / 820);
  const logoW = 22 * (870 / 183);

  const logo = (extra?: object) => (
    <Image
      source={LOGO_WHITE}
      style={{ position: 'absolute', left: 24, top: safeTop + 14, height: 22, width: logoW, zIndex: 3, ...extra }}
      resizeMode="contain"
    />
  );

  const content = (
    <View style={{ flex: 1, backgroundColor: BLUE }}>
      <View style={{ flex: 1, minHeight: 372, overflow: 'hidden', backgroundColor: BLUE }} onLayout={onStageLayout}>
        {H > 0 && SW > 0 ? (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            bounces={false}
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / SW);
              if (index !== slide && index >= 0 && index < SLIDES) setSlide(index);
            }}
          >
            {/* Slide 1 — the hopeful portrait */}
            <View style={{ width: SW, height: H, overflow: 'hidden' }}>
              <Text
                style={{
                  position: 'absolute',
                  top: safeTop + 36,
                  left: 0,
                  right: 0,
                  zIndex: 2,
                  paddingHorizontal: 24,
                  textAlign: 'center',
                  fontFamily: FONT.heavy,
                  fontSize: 27,
                  lineHeight: 28,
                  letterSpacing: -0.5,
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                }}
              >
                KSBSA PRESIDENT{'\n'}HOPEFUL &apos;27
              </Text>
              <Image
                source={PORTRAIT}
                style={{ position: 'absolute', bottom: 0, left: (SW - portraitW) / 2, width: portraitW, height: portraitH }}
                resizeMode="contain"
              />
            </View>

            {/* Slide 2 — the student with her books */}
            <View style={{ width: SW, height: H, overflow: 'hidden' }}>
              <Burst size={420} style={{ right: -104, top: 6 }} />
              <View
                pointerEvents="none"
                style={{ position: 'absolute', right: -80, top: 172, width: 300, height: 300, borderRadius: 150, backgroundColor: DISC }}
              />
              <Spark size={20} style={{ right: 28, top: 78 }} />
              <Spark size={12} style={{ left: 26, top: 250, opacity: 0.9 }} />
              {logo()}
              <Text
                style={{
                  position: 'absolute',
                  top: safeTop + 108,
                  left: 24,
                  right: 24,
                  zIndex: 1,
                  fontFamily: FONT.heavy,
                  fontSize: 30,
                  lineHeight: 29,
                  letterSpacing: -0.6,
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                }}
              >
                All your course material in one place!
              </Text>
              <Image
                source={STUDENT}
                style={{ position: 'absolute', right: -104, bottom: 0, width: studentW, height: studentH, zIndex: 2 }}
                resizeMode="contain"
              />
            </View>

            {/* Slide 3 — the archive: tilted prints + semester seal */}
            <View style={{ width: SW, height: H, overflow: 'hidden' }}>
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: -72, bottom: -70, width: 250, height: 250, borderRadius: 125, backgroundColor: DISC }}
              />
              <Rings size={236} style={{ right: -88, bottom: -94 }} />
              <Spark size={18} style={{ right: 26, top: 76 }} />
              <Spark size={14} style={{ right: 56, bottom: 162, opacity: 0.9 }} />
              {logo()}
              <View style={{ position: 'absolute', top: safeTop + 108, left: 24, right: 24, zIndex: 2, alignItems: 'flex-end' }}>
                <Text
                  style={{
                    fontFamily: FONT.heavy,
                    fontSize: 30,
                    lineHeight: 29,
                    letterSpacing: -0.6,
                    textTransform: 'uppercase',
                    textAlign: 'right',
                    color: '#FFFFFF',
                  }}
                >
                  Every past{'\n'}question
                </Text>
                <Text
                  style={{
                    marginTop: 10,
                    fontFamily: FONT.medium,
                    fontSize: 15,
                    lineHeight: 20.3,
                    textAlign: 'right',
                    color: 'rgba(255,255,255,0.86)',
                  }}
                >
                  sorted by course{'\n'}and semester
                </Text>
              </View>
              <View
                style={{
                  position: 'absolute',
                  left: 26,
                  top: 198,
                  zIndex: 2,
                  width: 152,
                  paddingHorizontal: 7,
                  paddingTop: 7,
                  paddingBottom: 9,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 6,
                  transform: [{ rotate: '5deg' }],
                  shadowColor: '#001238',
                  shadowOpacity: 0.45,
                  shadowRadius: 16,
                  shadowOffset: { width: 0, height: 10 },
                  elevation: 8,
                }}
              >
                <Image source={SHEET} style={{ width: 138, height: 138 * (642 / 860), borderRadius: 3 }} resizeMode="cover" />
              </View>
              <View
                style={{
                  position: 'absolute',
                  left: -18,
                  bottom: 74,
                  zIndex: 2,
                  width: 244,
                  paddingHorizontal: 8,
                  paddingTop: 8,
                  paddingBottom: 10,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 6,
                  transform: [{ rotate: '-5deg' }],
                  shadowColor: '#001238',
                  shadowOpacity: 0.45,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 12 },
                  elevation: 8,
                }}
              >
                <Image source={PAPERS} style={{ width: 228, height: 228 * (396 / 900), borderRadius: 3 }} resizeMode="cover" />
              </View>
              <View
                style={{
                  position: 'absolute',
                  left: 190,
                  bottom: 148,
                  zIndex: 3,
                  width: 74,
                  height: 74,
                  borderRadius: 37,
                  backgroundColor: '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  transform: [{ rotate: '8deg' }],
                  shadowColor: '#001648',
                  shadowOpacity: 0.4,
                  shadowRadius: 14,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 8,
                }}
              >
                <Text style={{ fontFamily: FONT.heavy, fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 11, color: '#15171C' }}>
                  Sem 1
                </Text>
                <View style={{ width: 20, height: 1, backgroundColor: 'rgba(21,23,28,0.25)' }} />
                <Text style={{ fontFamily: FONT.heavy, fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 11, color: '#15171C' }}>
                  Sem 2
                </Text>
              </View>
            </View>
          </ScrollView>
        ) : null}

        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 40, zIndex: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {[0, 1, 2].map((index) => (
            <Pressable
              key={index}
              onPress={() => goTo(index)}
              hitSlop={12}
              accessibilityRole="tab"
              accessibilityState={{ selected: slide === index }}
              accessibilityLabel={`Slide ${index + 1} of ${SLIDES}`}
            >
              <View
                style={{
                  width: slide === index ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: slide === index ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                }}
              />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Bottom sheet panel */}
      <View
        style={{
          zIndex: 5,
          marginTop: -24,
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 18 + safeBottom,
          backgroundColor: c.surface,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          shadowColor: '#001640',
          shadowOpacity: 0.35,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: -10 },
          elevation: 18,
        }}
      >
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.field, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 }}>
          <Text style={{ fontFamily: FONT.medium, fontSize: 12, color: c.ink2 }}>Welcome</Text>
        </View>
        <Text style={{ fontFamily: FONT.display, fontSize: 26, letterSpacing: -0.5, lineHeight: 29, color: c.ink, marginTop: 12 }}>
          {isSignup ? 'Sign up to KSBSA' : 'Sign in to KSBSA'}
        </Text>

        <Pressable
          onPress={onGoogle}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => ({
            height: 50,
            borderRadius: 999,
            backgroundColor: c.blue,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 10,
            marginTop: 16,
            opacity: busy ? 0.6 : pressed ? 0.88 : 1,
          })}
        >
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <GoogleMark />
          </View>
          <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: '#FFFFFF' }}>
            {busy ? (isSignup ? 'Signing up…' : 'Signing in…') : isSignup ? 'Sign up with Google' : 'Sign in with Google'}
          </Text>
        </Pressable>

        {error ? (
          <Text style={{ fontFamily: FONT.medium, fontSize: 13, lineHeight: 19, color: c.danger, marginTop: 10, paddingHorizontal: 2 }}>
            {error}
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 14 }}>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>{isSignup ? 'Already have an account? ' : 'New to KSBSA? '}</Text>
          <Pressable onPress={() => setMode(isSignup ? 'signin' : 'signup')} hitSlop={8}>
            <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>{isSignup ? 'Sign in' : 'Sign up'}</Text>
          </Pressable>
        </View>

        <View style={{ borderTopWidth: 1, borderTopColor: c.line, marginTop: 12, paddingTop: 9, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>Need help?</Text>
          <Pressable onPress={onWhatsApp} hitSlop={8}>
            <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>WhatsApp</Text>
          </Pressable>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>·</Text>
          <Pressable onPress={onEmail} hitSlop={8}>
            <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>Email</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: BLUE }} onLayout={onRootLayout}>
      {designH > 0 ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DESIGN_W,
            height: designH,
            transform: [{ scale }],
            transformOrigin: 'left top',
          }}
        >
          {content}
        </View>
      ) : null}
    </View>
  );
}
