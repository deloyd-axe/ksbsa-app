import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronRight } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { AccountSheet, type AccountEditPatch } from '../components/AccountSheet';
import { ProfileSettings } from '../components/ProfileSettings';
import { Sheet } from '../components/Sheet';
import { useStableTitle } from '../components/DeviceStage';
import { useRefreshTick } from '../components/PullToRefresh';
import { useToast } from '../components/Toast';
import { useAuth } from '../lib/authContext';
import { makeAvatarDataUrl } from '../lib/avatar';
import { LEVELS } from '../lib/constants';
import { initialsFor } from '../lib/profile';
import { fetchMySubmissions } from '../quiz/lib/examSession';
import type { SubmissionRecord } from '../quiz/types/exam';

interface ResultStats {
  attempts: number;
  quizzes: number;
  average: number;
}

function resultStats(submissions: SubmissionRecord[]): ResultStats {
  const quizzes = new Set(submissions.map((item) => item.courseSlug)).size;
  const attempts = submissions.length;
  const average =
    attempts === 0
      ? 0
      : Math.round(submissions.reduce((sum, item) => sum + item.percentage, 0) / attempts);
  return { attempts, quizzes, average };
}

export function ProfilePage() {
  useStableTitle('Profile — KSBSA');
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { profile, updateProfile, signOut } = useAuth();

  const [editOpen, setEditOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    if (!profile) return;
    let active = true;
    void fetchMySubmissions({ indexNumber: profile.indexNumber, fullName: profile.fullName }).then(
      (records) => {
        if (active) setSubmissions(records);
      },
    );
    return () => {
      active = false;
    };
  }, [profile, refreshTick]);

  if (!profile) return null;

  const levelLabel = LEVELS.find((item) => item.id === profile.level)?.label ?? '';
  const metaLine = [levelLabel, profile.indexNumber].filter(Boolean).join(' · ');
  const stats = resultStats(submissions);
  const avatarSrc = profile.photo ?? profile.googlePhoto;

  const openPhotoPicker = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const photo = await makeAvatarDataUrl(file);
      updateProfile({ photo });
      toast('Profile photo updated');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not use that image', 'error');
    }
  };

  const handleSaved = (patch: AccountEditPatch) => {
    updateProfile(patch);
    setEditOpen(false);
    toast('Profile updated');
  };

  const handleRemovePhoto = () => {
    updateProfile({ photo: null });
    setEditOpen(false);
    toast('Photo removed');
  };

  const handleSignOut = () => {
    signOut();
    setSignOutOpen(false);
    toast('Signed out');
  };

  return (
    <div className="page">
      <div className="px-5" style={{ paddingTop: 'calc(var(--safe-top) + 10px)' }}>
        <h1 className="screen-title">Profile</h1>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handlePhotoFile(event)}
      />

      <div className="page-scroll page-enter mt-4">
        <div className="px-5 pb-6">
          {/* Identity panel */}
          <section className="sheet-card p-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={openPhotoPicker}
                aria-label="Change profile photo"
                className="relative h-20 w-20 shrink-0 rounded-full"
              >
                <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[var(--control-bg)] font-display text-[26px] font-extrabold tracking-[-0.02em] text-ink">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt=""
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    initialsFor(profile.fullName)
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] bg-surface text-ink"
                >
                  <Camera size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <h1 className="truncate font-display text-[22px] leading-tight font-bold tracking-[-0.03em] text-ink">
                  {profile.fullName}
                </h1>
                <p className="mt-1 truncate text-[13px] text-ink-2">{profile.email}</p>
                {metaLine && <p className="mt-1.5 text-[13px] text-muted tabular-nums">{metaLine}</p>}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-block mt-4"
              onClick={() => setEditOpen(true)}
            >
              Edit profile
            </button>
          </section>

          {/* Results panel */}
          <section className="sheet-card divide-line mt-4">
            <Link to="/quizzes/results" className="course-row">
              <span className="min-w-0 flex-1 text-[15px] font-semibold tracking-[-0.005em] text-ink">
                My results
              </span>
              <span className="course-side">
                <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
            </Link>

            {stats.attempts > 0 ? (
              <div className="grid grid-cols-3 py-4" style={{ paddingInline: 'var(--row-x)' }}>
                {[
                  { label: 'Attempts', value: String(stats.attempts) },
                  { label: 'Quizzes', value: String(stats.quizzes) },
                  { label: 'Average', value: `${stats.average}%` },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-display text-[20px] leading-none font-extrabold tracking-[-0.02em] text-ink tabular-nums">
                      {item.value}
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-muted">{item.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex items-center justify-between gap-3 py-4"
                style={{ paddingInline: 'var(--row-x)' }}
              >
                <p className="text-[13px] text-muted">No attempts yet.</p>
                <Link to="/quizzes" className="btn btn-secondary btn-sm shrink-0">
                  Browse quizzes
                </Link>
              </div>
            )}
          </section>

          {/* Settings — grouped vertically, no separate screen */}
          <div className="mt-6">
            <ProfileSettings />
          </div>

          {/* About */}
          <div className="sheet-card divide-line mt-6">
            <Link to="/profile/about" className="course-row">
              <span className="min-w-0 flex-1 text-[15px] font-semibold tracking-[-0.005em] text-ink">
                About
              </span>
              <span className="course-side">
                <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
            </Link>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-block mt-4"
            onClick={() => setSignOutOpen(true)}
          >
            Sign out
          </button>
        </div>
      </div>

      <AccountSheet
        open={editOpen}
        profile={profile}
        onClose={() => setEditOpen(false)}
        onSaved={handleSaved}
        onRemovePhoto={handleRemovePhoto}
      />

      <Sheet
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        title="Sign out?"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary flex-1"
              onClick={() => setSignOutOpen(false)}
            >
              Cancel
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={handleSignOut}>
              Sign out
            </button>
          </>
        }
      >
        <p className="pb-1 text-[14px] leading-relaxed text-ink-2">
          Sign in again with Google to get back in. Your profile and quiz results stay on this
          device.
        </p>
      </Sheet>
    </div>
  );
}
