import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { CampaignPoster } from '../components/CampaignCard';
import { TopBar } from '../components/TopBar';
import { useStableTitle } from '../components/DeviceStage';
import { CONTACT_INFO } from '../lib/constants';

export function AboutPage() {
  useStableTitle('About — KSBSA');

  return (
    <div className="page">
      <TopBar title="About" backTo="/profile" />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          <CampaignPoster />

          <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
            A free library of lecture materials, past questions and timed practice quizzes for KNUST
            School of Business students. Files download directly and quizzes run in the app.
          </p>

          <div className="sheet-card divide-line mt-5">
            <a
              href={CONTACT_INFO.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="course-row"
            >
              <MessageCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-ink" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="course-title">WhatsApp</p>
                <p className="course-meta">{CONTACT_INFO.whatsapp}</p>
              </div>
              <span className="course-side">
                <ArrowUpRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
            </a>

            <a href={CONTACT_INFO.emailHref} className="course-row">
              <Mail size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-ink" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="course-title">Email</p>
                <p className="course-meta">{CONTACT_INFO.email}</p>
              </div>
              <span className="course-side">
                <ArrowUpRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
            </a>

            <a
              href="https://www.garailabs.tech/projects/ksbsa"
              target="_blank"
              rel="noopener"
              className="course-row"
            >
              <div className="min-w-0 flex-1">
                <p className="course-title">Gar AI Labs</p>
                <p className="course-meta">Built by Ewoke Lenny Bryan</p>
              </div>
              <span className="course-side">
                <ArrowUpRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
            </a>
          </div>

          <p className="mt-4 text-center text-[13px] text-muted">Version 1.1.0</p>
        </div>
      </div>
    </div>
  );
}
