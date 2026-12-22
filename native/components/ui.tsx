
import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { FONT, useTheme } from '../lib/theme';

export const ICON = 22;
export const STROKE = 2.2;

export function Screen({ children, scroll = true, padded = true }: { children: ReactNode; scroll?: boolean; padded?: boolean }) {
  const { c } = useTheme();
  const body = <View style={[{ flex: 1 }, padded ? { paddingHorizontal: 20 } : null]}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.paper }}>
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

export function TopBar({ title, backTo }: { title: string; backTo?: string }) {
  const { c } = useTheme();
  const router = useRouter();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace((backTo ?? '/') as never);
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 }}>
      <Pressable onPress={goBack} accessibilityLabel="Back" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center' }}>
        <ChevronLeft size={ICON} strokeWidth={STROKE} color={c.ink} />
      </Pressable>
      <Text style={{ fontFamily: FONT.bold, fontSize: 17, color: c.ink, flexShrink: 1 }} numberOfLines={1}>{title}</Text>
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <Text style={{ fontFamily: FONT.display, fontSize: 27, letterSpacing: -0.6, color: c.ink, paddingTop: 8, paddingBottom: 6 }}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.surface, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: 'hidden' }, style]}>{children}</View>;
}

export function Tile({ style }: { style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.tile, borderRadius: 20 }, style]} />;
}

export function Btn({ label, onPress, variant = 'primary', disabled }: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'text'; disabled?: boolean }) {
  const { c } = useTheme();
  if (variant === 'text') {
    return (
      <Pressable onPress={onPress} disabled={disabled} style={{ alignItems: 'center', paddingVertical: 12 }}>
        <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.blueInk }}>{label}</Text>
      </Pressable>
    );
  }
  const primary = variant === 'primary';
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ height: 50, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: primary ? c.blue : c.field, opacity: disabled ? 0.6 : pressed ? 0.85 : 1 })}>
      <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: primary ? '#FFFFFF' : c.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ onPress, children }: { onPress?: () => void; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15, opacity: pressed ? 0.7 : 1 })}>
      {children}
    </Pressable>
  );
}

export function Divider() {
  const { c } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.line, marginLeft: 16 }} />;
}

export function Seg<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.field, borderRadius: 999, padding: 3 }}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} style={{ flex: 1, minHeight: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, backgroundColor: active ? c.surface : 'transparent' }}>
            <Text style={{ fontFamily: active ? FONT.bold : FONT.medium, fontSize: 13, color: active ? c.ink : c.muted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, error, autoCapitalize }: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; error?: string; autoCapitalize?: 'none' | 'words' | 'characters' }) {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={{ fontFamily: FONT.medium, fontSize: 13, color: c.ink, marginBottom: 6 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        autoCapitalize={autoCapitalize ?? 'none'}
        autoCorrect={false}
        style={{ height: 48, borderRadius: 16, backgroundColor: c.field, paddingHorizontal: 16, fontFamily: FONT.medium, fontSize: 15, color: c.ink }}
      />
      {error ? <Text style={{ fontFamily: FONT.medium, fontSize: 13, color: c.danger, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <Text style={{ fontFamily: FONT.body, fontSize: 13.5, color: c.muted, textAlign: 'center', paddingVertical: 24, lineHeight: 20 }}>{children}</Text>;
}
