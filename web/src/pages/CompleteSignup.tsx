import { useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthStage } from '../components/AuthStage';
import { useStableTitle } from '../components/DeviceStage';
import { useToast } from '../components/Toast';
import { useAuth } from '../lib/authContext';
import { LEVELS } from '../lib/constants';
import { initialsFor, type StudentLevel } from '../lib/profile';

const REFERENCE_PATTERN = /^[A-Za-z0-9-]{5,15}$/;

/**
 * First-time Google account step. Only accounts without a saved profile reach
 * this screen; completing it binds a profile to the Google `sub` so the next
 * sign-in goes straight into the app.
 */
export function CompleteSignup() {
  useStableTitle('Create account — KSBSA');
  const { session, completeSignup, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(session?.name ?? '');
  const [level, setLevel] = useState<StudentLevel>('level-100');
  const [indexNumber, setIndexNumber] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const nameId = useId();
  const refId = useId();

  if (!session) return null;

  const trimmedName = fullName.trim();
  const nameError = trimmedName.length < 2 ? 'Enter your name.' : '';
  const trimmedRef = indexNumber.trim().toUpperCase();
  const refError =
    trimmedRef && !REFERENCE_PATTERN.test(trimmedRef)
      ? 'Use 5–15 letters or digits, or leave blank.'
      : '';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || refError) return;
    completeSignup({ fullName: trimmedName, level, indexNumber: trimmedRef });
    toast('Account created');
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-page">
      <AuthStage variant="compact" />

      <div className="auth-panel">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--control-bg)] font-display text-[11px] font-extrabold tracking-[-0.02em] text-ink">
            {session.picture ? (
              <img
                src={session.picture}
                alt=""
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              initialsFor(fullName || session.name)
            )}
          </span>
          <p className="truncate text-[13px] text-muted">{session.email}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mt-4">
            <label htmlFor={nameId} className="mb-1.5 block px-1 text-[13px] font-semibold text-ink">
              Full name
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              aria-invalid={submitted && Boolean(nameError) ? 'true' : 'false'}
              placeholder="Your name"
              className="field-input"
            />
            {submitted && nameError && (
              <p className="mt-1.5 px-1 text-[13px] font-medium text-[var(--danger)]">{nameError}</p>
            )}
          </div>

          <div className="mt-4">
            <p className="mb-1.5 px-1 text-[13px] font-semibold text-ink">Level</p>
            <div className="segmented" role="tablist" aria-label="Level">
              {LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={level === item.id}
                  className="segmented-item"
                  onClick={() => setLevel(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor={refId} className="mb-1.5 block px-1 text-[13px] font-semibold text-ink">
              Reference number <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id={refId}
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              value={indexNumber}
              onChange={(event) => setIndexNumber(event.target.value)}
              aria-invalid={submitted && Boolean(refError) ? 'true' : 'false'}
              placeholder="2094812"
              className="field-input uppercase placeholder:normal-case"
            />
            {submitted && refError && (
              <p className="mt-1.5 px-1 text-[13px] font-medium text-[var(--danger)]">{refError}</p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-block mt-5">
            Create account
          </button>
          <button type="button" className="text-btn mt-2 w-full" onClick={() => signOut()}>
            Use another Google account
          </button>
        </form>
      </div>
    </div>
  );
}
