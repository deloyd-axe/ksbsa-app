import { useEffect, useId, useState, type FormEvent } from 'react';
import { Sheet } from './Sheet';
import { LEVELS } from '../lib/constants';
import type { StudentLevel, UserProfile } from '../lib/profile';

export interface AccountEditPatch {
  fullName: string;
  level: StudentLevel;
  indexNumber: string;
}

interface AccountSheetProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSaved: (patch: AccountEditPatch) => void;
  onRemovePhoto?: () => void;
}

const REFERENCE_PATTERN = /^[A-Za-z0-9-]{5,15}$/;

/** Edit profile — full name, level, reference number; email comes from the Google account. */
export function AccountSheet({ open, profile, onClose, onSaved, onRemovePhoto }: AccountSheetProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [level, setLevel] = useState<StudentLevel>(profile.level);
  const [indexNumber, setIndexNumber] = useState(profile.indexNumber);
  const [submitted, setSubmitted] = useState(false);
  const nameId = useId();
  const refId = useId();

  useEffect(() => {
    if (!open) return;
    setFullName(profile.fullName);
    setLevel(profile.level);
    setIndexNumber(profile.indexNumber);
    setSubmitted(false);
  }, [open, profile]);

  const trimmedName = fullName.trim();
  const nameError = trimmedName.length < 2 ? 'Enter your name.' : '';
  const trimmedRef = indexNumber.trim();
  const refError =
    trimmedRef && !REFERENCE_PATTERN.test(trimmedRef)
      ? 'Use 5–15 letters or digits, or leave blank.'
      : '';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || refError) return;
    onSaved({ fullName: trimmedName, level, indexNumber: trimmedRef.toUpperCase() });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Edit profile"
      footer={
        <>
          <button type="button" className="btn btn-secondary flex-1" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="account-form" className="btn btn-primary flex-1">
            Save changes
          </button>
        </>
      }
    >
      <form id="account-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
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

        <div className="sheet-card divide-line">
          <div
            className="flex items-baseline justify-between gap-3 px-4 py-3.5"
            style={{ paddingInline: 'var(--row-x)' }}
          >
            <span className="shrink-0 text-[13px] font-semibold text-muted">Email</span>
            <span className="min-w-0 truncate text-[15px] font-medium text-ink">{profile.email}</span>
          </div>
        </div>
        <p className="px-1 text-[13px] text-muted">Email comes from your Google account.</p>

        <div>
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

        <div>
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

        {profile.photo && onRemovePhoto && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRemovePhoto}>
            Remove photo
          </button>
        )}

        <p className="pb-1 text-[13px] text-muted">Saved on this device.</p>
      </form>
    </Sheet>
  );
}
