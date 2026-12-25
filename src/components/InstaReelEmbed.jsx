import { useState } from 'react';
import { Play } from 'lucide-react';

/** Instagram's live embed widget (iframe/blockquote) renders unreliably at small
 * sizes and leaves blank space on narrow viewports (confirmed via devtools — it's
 * Instagram's own white iframe background, not ours), so instead we show the reel's
 * real thumbnail photo with a play button overlay that links out to the real reel. */
export default function InstaReelEmbed({ reelId }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const reelUrl = `https://www.instagram.com/reel/${reelId}/`;

  if (thumbFailed) {
    return (
      <a className="insta-reel-item insta-reel-fallback" href={reelUrl} target="_blank" rel="noopener noreferrer">
        <img src="/images/brands/instagram.svg" alt="" className="insta-reel-fallback-badge" />
        <span className="insta-reel-fallback-play"><Play className="ico-svg" fill="currentColor" /></span>
        <span className="insta-reel-fallback-label">Watch Reel<br />on Instagram</span>
      </a>
    );
  }

  return (
    <a className="insta-reel-item insta-reel-thumb" href={reelUrl} target="_blank" rel="noopener noreferrer">
      <img
        src={`https://www.instagram.com/p/${reelId}/media/?size=l`}
        alt="Instagram reel preview"
        loading="lazy"
        onError={() => setThumbFailed(true)}
      />
      <span className="insta-reel-thumb-play"><Play className="ico-svg" fill="currentColor" /></span>
      <img src="/images/brands/instagram.svg" alt="" className="insta-reel-thumb-badge" />
    </a>
  );
}
