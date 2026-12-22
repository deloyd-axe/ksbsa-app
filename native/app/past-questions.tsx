
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ChevronRight, FileText } from 'lucide-react-native';
import { fetchResources } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatBytes } from '../lib/numbers';
import type { ResourceItem } from '../lib/types';
import { FONT, useTheme } from '../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, TopBar } from '../components/ui';

export default function PastQuestionsScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<ResourceItem[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetchResources().then((all) => setItems(all.filter((r) => r.section === 'past-question'))).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load past questions.'));
  }, []);
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  const groups = new Map<string, ResourceItem[]>();
  for (const item of items ?? []) {
    const key = `${item.courseCode} · ${item.courseTitle}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return (
    <Screen>
      <TopBar title="Past questions" backTo="/" />
      {!items && !error ? <ActivityIndicator color={c.muted} style={{ marginTop: 24 }} /> : null}
      {error ? <Hint>{error}</Hint> : null}
      {items && items.length === 0 ? <Hint>No past questions yet.</Hint> : null}
      {Array.from(groups.entries()).map(([heading, list]) => (
        <View key={heading} style={{ marginTop: 12 }}>
          <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.ink2, marginBottom: 6 }}>{heading}</Text>
          <Card>
            {list.map((item, i) => (
              <View key={item.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Row onPress={() => { void WebBrowser.openBrowserAsync(item.downloadUrl); }}>
                  <FileText size={ICON} strokeWidth={STROKE} color={c.ink} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONT.medium, fontSize: 14.5, color: c.ink }} numberOfLines={1}>{item.title}</Text>
                    <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: c.muted, marginTop: 2 }}>{item.academicYear} · {formatBytes(item.sizeBytes)}</Text>
                  </View>
                  <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
                </Row>
              </View>
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
