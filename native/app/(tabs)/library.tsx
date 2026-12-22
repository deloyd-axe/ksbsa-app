
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ChevronRight, Search } from 'lucide-react-native';
import { fetchCourses } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { Course } from '../../lib/types';
import { FONT, useTheme } from '../../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, Seg, Title } from '../../components/ui';

type LevelFilter = 'all' | Course['level'];

export default function LibraryTab() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState('');
  const [level, setLevel] = useState<LevelFilter>('all');

  useEffect(() => {
    fetchCourses().then(setCourses).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load courses.'));
  }, []);

  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  const shown = (courses ?? []).filter((course) => level === 'all' || course.level === level);

  return (
    <Screen>
      <Title>Library</Title>
      <Pressable onPress={() => router.push('/search')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, borderRadius: 999, backgroundColor: c.field, paddingHorizontal: 16, marginTop: 6 }}>
        <Search size={ICON} strokeWidth={STROKE} color={c.muted} />
        <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>Search courses and materials</Text>
      </Pressable>

      <View style={{ marginTop: 12 }}>
        <Seg
          options={[{ id: 'all', label: 'All' }, { id: 'level-100', label: 'Level 100' }, { id: 'level-200', label: 'Level 200' }, { id: 'level-300', label: 'Level 300' }]}
          value={level}
          onChange={setLevel}
        />
      </View>

      {!courses && !error ? <ActivityIndicator color={c.muted} style={{ marginTop: 28 }} /> : null}
      {error ? <Hint>{error}</Hint> : null}
      {courses && shown.length === 0 ? <Hint>No courses here yet.</Hint> : null}

      {shown.length > 0 && (
        <Card style={{ marginTop: 14 }}>
          {shown.map((course, i) => (
            <View key={course.id}>
              {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
              <Row onPress={() => router.push(`/course/${course.slug}`)}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink }} numberOfLines={1}>{course.code} · {course.title}</Text>
                  <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginTop: 2 }} numberOfLines={1}>{course.lecturer}</Text>
                </View>
                <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
              </Row>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
