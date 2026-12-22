
import { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ChevronRight, FileText, Search } from 'lucide-react-native';
import { fetchCourses, fetchResources } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Course, ResourceItem } from '../lib/types';
import { FONT, useTheme } from '../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, TopBar } from '../components/ui';

export default function SearchScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  useEffect(() => {
    fetchCourses().then(setCourses).catch(() => {});
    fetchResources().then(setResources).catch(() => {});
  }, []);
  const query = q.trim().toLowerCase();
  const courseHits = useMemo(() => (query ? courses.filter((x) => `${x.code} ${x.title} ${x.lecturer}`.toLowerCase().includes(query)) : []), [query, courses]);
  const resourceHits = useMemo(() => (query ? resources.filter((x) => `${x.title} ${x.courseCode} ${x.courseTitle}`.toLowerCase().includes(query)) : []), [query, resources]);
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <Screen>
      <TopBar title="Search" backTo="/" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 16, backgroundColor: c.field, paddingHorizontal: 14 }}>
        <Search size={ICON} strokeWidth={STROKE} color={c.muted} />
        <TextInput autoFocus value={q} onChangeText={setQ} placeholder="Courses, materials, lecturers" placeholderTextColor={c.muted} style={{ flex: 1, fontFamily: FONT.medium, fontSize: 15, color: c.ink }} />
      </View>

      {!query ? <Hint>Search the library by course code, title or lecturer.</Hint> : null}
      {query && courseHits.length === 0 && resourceHits.length === 0 ? <Hint>Nothing matches “{q.trim()}”.</Hint> : null}

      {courseHits.length > 0 && (
        <>
          <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.ink2, marginTop: 16, marginBottom: 6 }}>Courses</Text>
          <Card>
            {courseHits.map((course, i) => (
              <View key={course.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Row onPress={() => router.push(`/course/${course.slug}`)}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONT.bold, fontSize: 14.5, color: c.ink }}>{course.code} · {course.title}</Text>
                    <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginTop: 2 }}>{course.lecturer}</Text>
                  </View>
                  <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
                </Row>
              </View>
            ))}
          </Card>
        </>
      )}

      {resourceHits.length > 0 && (
        <>
          <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.ink2, marginTop: 16, marginBottom: 6 }}>Materials</Text>
          <Card>
            {resourceHits.slice(0, 40).map((item, i) => (
              <View key={item.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Row onPress={() => { void WebBrowser.openBrowserAsync(item.downloadUrl); }}>
                  <FileText size={ICON} strokeWidth={STROKE} color={c.ink} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONT.medium, fontSize: 14.5, color: c.ink }} numberOfLines={1}>{item.title}</Text>
                    <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: c.muted, marginTop: 2 }}>{item.courseCode} · {item.courseTitle}</Text>
                  </View>
                </Row>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
