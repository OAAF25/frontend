import { Sparkles, Gem, MessageCircle, Truck } from 'lucide-react';

const MESSAGES = [
  [Sparkles, 'New prices are live — Mini Pouches from ₹20/pc'],
  [Gem, 'Bulk orders from ₹15/pc'],
  [MessageCircle, 'DM to customize your pouch today'],
  [Truck, 'Ships Pan-India'],
];

/** Scrolling marquee bar above the header — doubled list for a seamless loop, same as the demo. */
export default function AnnounceBar() {
  const items = [...MESSAGES, ...MESSAGES];
  return (
    <div className="announce">
      <div className="announce-track">
        {items.map(([Icon, text], i) => (
          <span key={i}><Icon className="ico-svg" /> {text}</span>
        ))}
      </div>
    </div>
  );
}
