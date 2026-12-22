import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, CircleAlert, Download, Loader2, Share2, User } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { fetchCourseDetail } from '../lib/api';
import { downloadResourcesAsZip, type BulkProgress } from '../lib/bulkDownload';
import { MATERIAL_CATEGORIES } from '../lib/constants';
import { copyText, downloadFile } from '../lib/download';
import { levelLabel, pluralize, semesterLabel } from '../lib/format';
import type { Course, LecturerProfile, ResourceItem } from '../lib/types';
import { EmptyState } from '../components/EmptyState';
import { FileRow } from '../components/FileRow';
import { FileSheet } from '../components/FileSheet';
import { TopBar } from '../components/TopBar';
import { useStableTitle } from '../components/DeviceStage';
import { useToast } from '../components/Toast';

interface Detail {
  course: Course;
  lecturerProfile: LecturerProfile | null;
  resources: ResourceItem[];
}

export function CoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const toast = useToast();

  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeFile, setActiveFile] = useState<ResourceItem | null>(null);

  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<BulkProgress | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError('');
    fetchCourseDetail(slug)
      .then((data) => {
        if (active) setDetail(data);
      })
      .catch(() => {
        if (active) setError("Couldn't load this course. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, reloadKey]);

  const materials = useMemo(
    () => (detail?.resources ?? []).filter((item) => item.section === 'material'),
    [detail],
  );
  const pastQuestions = useMemo(
    () => (detail?.resources ?? []).filter((item) => item.section === 'past-question'),
    [detail],
  );

  useStableTitle(
    detail ? `${detail.course.code ? `${detail.course.code} · ` : ''}${detail.course.title} — KSBSA` : 'Course — KSBSA',
  );

  const handleDownload = useCallback(
    async (item: ResourceItem) => {
      const outcome = await downloadFile(item.downloadUrl, item.downloadFilename);
      toast(outcome.method === 'folder' ? `Saved to ${outcome.folderName}` : 'Download started');
    },
    [toast],
  );

  const handleBulkZip = async () => {
    if (!detail || materials.length === 0) return;
    setBulkBusy(true);
    try {
      const result = await downloadResourcesAsZip(
        materials,
        `${detail.course.slug}-materials`,
        setBulkProgress,
      );
      if (result.failedCount > 0) {
        toast(`${result.failedCount} of ${materials.length} files couldn't be fetched`, 'error');
      } else {
        toast(
          result.savedToFolder
            ? `Saved to ${result.savedToFolder}`
            : materials.length === 1
              ? 'File ready'
              : `${materials.length} files zipped`,
        );
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Bulk download failed.', 'error');
    } finally {
      window.setTimeout(() => {
        setBulkBusy(false);
        setBulkProgress(null);
      }, 800);
    }
  };

  const shareCourse = async () => {
    const ok = await copyText(window.location.href);
    toast(ok ? 'Link copied' : "Couldn't copy the link", ok ? 'success' : 'error');
  };

  const pct =
    bulkProgress && bulkProgress.totalBytes > 0
      ? Math.min(100, Math.round((bulkProgress.loadedBytes / bulkProgress.totalBytes) * 100))
      : 0;

  return (
    <div className="page">
      <TopBar
        title={detail?.course.code || 'Course'}
        backTo="/library"
        right={
          detail ? (
            <button
              type="button"
              className="icon-btn icon-btn-fill"
              aria-label="Copy course link"
              onClick={() => void shareCourse()}
            >
              <Share2 size={ICON_SIZE} strokeWidth={ICON_STROKE} />
            </button>
          ) : undefined
        }
      />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          {loading ? (
            <div aria-hidden="true">
              <div className="skeleton h-8 w-5/6" />
              <div className="skeleton mt-5 h-16 w-full" />
              <div className="skeleton mt-5 h-24 w-full" />
              <div className="skeleton mt-3 h-24 w-full" />
            </div>
          ) : error || !detail ? (
            <EmptyState
              icon={CircleAlert}
              title="Course didn't load"
              hint={error || 'This course may have been removed.'}
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setReloadKey((key) => key + 1)}
                  >
                    Try again
                  </button>
                  <Link to="/library" className="btn btn-secondary btn-sm">
                    Back to Library
                  </Link>
                </div>
              }
            />
          ) : (
            <>
              <h1 className="font-display text-[26px] leading-[1.14] font-bold tracking-[-0.025em] text-ink">
                {detail.course.title}
              </h1>

              {detail.lecturerProfile ? (
                <Link
                  to={`/lecturers/${detail.lecturerProfile.id}`}
                  className="mt-4 flex items-center gap-3 rounded-[20px] bg-tile p-3 transition-colors active:bg-field"
                >
                  <img
                    src={detail.lecturerProfile.photoUrl}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-full bg-surface-2 object-cover object-top ring-1 ring-line"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-bold text-ink">
                      {detail.lecturerProfile.name}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-[1.45] text-muted">
                      {detail.lecturerProfile.title}
                      {detail.lecturerProfile.department
                        ? ` · ${detail.lecturerProfile.department}`
                        : ''}
                      {` · ${levelLabel(detail.course.level)} · ${semesterLabel(detail.course.semester)}`}
                    </span>
                  </span>
                  <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ) : (
                <div className="mt-4 flex items-center gap-3 rounded-[20px] bg-tile p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-field text-muted">
                    <User size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">
                      {detail.course.lecturer || 'Lecturer TBA'}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-[1.45] text-muted">
                      {levelLabel(detail.course.level)} · {semesterLabel(detail.course.semester)}
                    </span>
                  </span>
                </div>
              )}

              {detail.course.description && (
                <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
                  {detail.course.description}
                </p>
              )}

              {materials.length === 0 && (
                <p className="mt-6 py-4 text-center text-sm text-muted">
                  No materials uploaded yet.
                </p>
              )}

              {MATERIAL_CATEGORIES.map((category) => {
                const group = materials.filter((item) => item.category === category.id);
                if (group.length === 0) return null;
                return (
                  <section key={category.id} aria-labelledby={`cat-${category.id}`} className="mt-6">
                    <div className="mb-2 flex items-baseline justify-between px-1">
                      <h2 id={`cat-${category.id}`} className="text-[15px] font-bold text-ink">
                        {category.plural}
                      </h2>
                      <span className="meta">{group.length}</span>
                    </div>
                    <div className="sheet-card divide-line">
                      {group.map((item) => (
                        <FileRow
                          key={item.id}
                          item={item}
                          onOpen={setActiveFile}
                          onDownload={handleDownload}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}

              <section aria-labelledby="past-questions-heading" className="mt-6">
                <div className="mb-2 flex items-baseline justify-between px-1">
                  <h2 id="past-questions-heading" className="text-[15px] font-bold text-ink">
                    Past questions
                  </h2>
                  <span className="meta">{pastQuestions.length}</span>
                </div>
                {pastQuestions.length === 0 ? (
                  <p className="py-4 text-[13px] text-muted">
                    No past questions for this course yet.
                  </p>
                ) : (
                  <div className="sheet-card divide-line">
                    {pastQuestions.map((item) => (
                      <FileRow
                        key={item.id}
                        item={item}
                        onOpen={setActiveFile}
                        onDownload={handleDownload}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {!loading && !error && detail && materials.length > 0 && (
        <div className="dock">
          {bulkBusy && bulkProgress ? (
            <div>
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Loader2 size={ICON_SIZE} strokeWidth={ICON_STROKE} className="animate-spin" aria-hidden="true" />
                <span className="truncate">
                  {bulkProgress.phase === 'packing'
                    ? 'Building ZIP…'
                    : `${bulkProgress.currentIndex}/${bulkProgress.totalFiles} · ${bulkProgress.currentTitle}`}
                </span>
              </div>
              <div className="progress-track mt-2">
                <div className="progress-fill" style={{ width: `${Math.max(8, pct)}%` }} />
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => void handleBulkZip()}
            >
              <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span>Download all {pluralize(materials.length, 'file')} (.zip)</span>
            </button>
          )}
        </div>
      )}

      <FileSheet item={activeFile} onClose={() => setActiveFile(null)} />
    </div>
  );
}
