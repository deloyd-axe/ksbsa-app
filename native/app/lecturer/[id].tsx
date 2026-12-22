
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { fetchLecturerDetail } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { Course, LecturerProfile } from '../../lib/types';
import { FONT, useTheme } from '../../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, TopBar } from '../../components/ui';

export default function LecturerScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<{ lecturer: LecturerProfile; courses: Course[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!id) return;
    fetchLecturerDetail(String(id)).then(setData).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load this lecturer.'));
  }, [id]);
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <Screen>
      <TopBar title="Lecturer" backTo="/library" />
      {!data && !error ? <ActivityIndicator color={c.muted} style={{ marginTop: 24 }} /> : null}
      {error ? <Hint>{error}</Hint> : null}
      {data ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 }}>
            {data.lecturer.photoUrl ? <Image source={{ uri: data.lecturer.photoUrl }} style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.field }} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONT.display, fontSize: 21, letterSpacing: -0.4, color: c.ink }}>{data.lecturer.name}</Text>
              <Text style={{ fontFamily: FONT.body, fontSize: 13.5, color: c.ink2, marginTop: 2 }}>{data.lecturer.title}</Text>
              <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginTop: 2 }}>{data.lecturer.department}</Text>
            </View>
          </View>
          {data.lecturer.bio ? <Text style={{ fontFamily: FONT.body, fontSize: 14.5, lineHeight: 22, color: c.ink2, marginTop: 16 }}>{data.lecturer.bio}</Text> : null}
          {data.lecturer.researchAreas ? (
            <Text style={{ fontFamily: FONT.body, fontSize: 13.5, lineHeight: 20, color: c.muted, marginTop: 10 }}>Research: {data.lecturer.researchAreas}</Text>
          ) : null}
          <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink, marginTop: 20, marginBottom: 8 }}>Courses</Text>
          <Card>
            {data.courses.map((course, i) => (
              <View key={course.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Row onPress={() => router.push(`/course/${course.slug}`)}>
                  <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 14.5, color: c.ink }} numberOfLines={1}>{course.code} · {course.title}</Text>
                  <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
                </Row>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
