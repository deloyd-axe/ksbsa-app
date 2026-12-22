
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ChevronRight, FileText } from 'lucide-react-native';
import { fetchCourseDetail } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { MATERIAL_CATEGORIES } from '../../lib/constants';
import { formatBytes } from '../../lib/numbers';
import type { Course, LecturerProfile, ResourceItem } from '../../lib/types';
import { FONT, useTheme } from '../../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, TopBar } from '../../components/ui';

export default function CourseScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [data, setData] = useState<{ course: Course; lecturerProfile: LecturerProfile | null; resources: ResourceItem[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!slug) return;
    fetchCourseDetail(String(slug)).then(setData).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load this course.'));
  }, [slug]);
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  const materials = (data?.resources ?? []).filter((r) => r.section === 'material');
  const past = (data?.resources ?? []).filter((r) => r.section === 'past-question');

  const renderResource = (item: ResourceItem, i: number) => (
    <View key={item.id}>
      {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
      <Row onPress={() => { void WebBrowser.openBrowserAsync(item.downloadUrl); }}>
        <FileText size={ICON} strokeWidth={STROKE} color={c.ink} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONT.medium, fontSize: 14.5, color: c.ink }} numberOfLines={1}>{item.title}</Text>
          <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: c.muted, marginTop: 2 }}>
            {MATERIAL_CATEGORIES.find((m) => m.id === item.category)?.label ?? 'Past question'} · {formatBytes(item.sizeBytes)}
          </Text>
        </View>
      </Row>
    </View>
  );

  return (
    <Screen>
      <TopBar title={data?.course.code ?? 'Course'} backTo="/library" />
      {!data && !error ? <ActivityIndicator color={c.muted} style={{ marginTop: 24 }} /> : null}
      {error ? <Hint>{error}</Hint> : null}
      {data ? (
        <>
          <Text style={{ fontFamily: FONT.display, fontSize: 26, letterSpacing: -0.5, color: c.ink, marginTop: 4 }}>{data.course.title}</Text>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.ink2, marginTop: 6 }}>
            {data.lecturerProfile?.name ?? data.course.lecturer} · Sem {data.course.semester === 'sem-1' ? '1' : '2'} · {data.course.level.replace('level-', 'Level ')}
          </Text>
          {data.lecturerProfile ? (
            <Pressable onPress={() => router.push(`/lecturer/${data.lecturerProfile?.id}`)} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
              <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>View lecturer</Text>
              <ChevronRight size={16} strokeWidth={STROKE} color={c.blueInk} />
            </Pressable>
          ) : null}

          <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink, marginTop: 18, marginBottom: 8 }}>Materials</Text>
          {materials.length > 0 ? <Card>{materials.map(renderResource)}</Card> : <Hint>No materials uploaded yet.</Hint>}
          {past.length > 0 ? (
            <>
              <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink, marginTop: 18, marginBottom: 8 }}>Past questions</Text>
              <Card>{past.map(renderResource)}</Card>
            </>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
