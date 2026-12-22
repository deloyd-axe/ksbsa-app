import { asset } from '../lib/asset';

interface CampaignCardProps {
  onClick: () => void;
}

export function CampaignCard({ onClick }: CampaignCardProps) {
  return (
    <button type="button" className="campaign-card" onClick={onClick} aria-label="KSBSA President Hopeful '27 — Collins Amoah">
      <span className="campaign-disc" aria-hidden="true" />
      <img src={asset('/images/vp-portrait.png')} alt="" aria-hidden="true" className="campaign-portrait" />
      <span className="campaign-copy">
        <span className="campaign-wordmark">
          KSBSA PRESIDENT
          <br />
          HOPEFUL &apos;27
        </span>
        <span className="campaign-name">
          <span aria-hidden="true" />
          <span>MR. COLLINS AMOAH</span>
          <span aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

export function CampaignPoster() {
  return (
    <div className="poster" role="img" aria-label="Campaign poster: Collins Amoah, KSBSA President Hopeful '27">
      <span className="poster-disc" aria-hidden="true" />
      <img src={asset('/images/vp-portrait.png')} alt="" aria-hidden="true" className="poster-portrait" />
      <div className="poster-copy" aria-hidden="true">
        <p className="poster-wordmark">KSBSA PRESIDENT HOPEFUL &apos;27</p>
        <div className="poster-name">
          <span />
          <span>MR. COLLINS AMOAH</span>
          <span />
        </div>
      </div>
    </div>
  );
}
