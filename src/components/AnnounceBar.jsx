import { useEffect, useState } from 'react';
import { Sparkles, Gem, MessageCircle, Truck, PartyPopper } from 'lucide-react';
import api from '../api/client';

const MESSAGES = [
  [Sparkles, 'New prices are live — Mini Pouches from ₹20/pc'],
  [Gem, 'Bulk orders from ₹15/pc'],
  [MessageCircle, 'DM to customize your pouch today'],
  [Truck, 'Free delivery on orders above ₹1499'],
];

/** Scrolling marquee bar above the header — doubled list for a seamless loop, same as the demo. */
export default function AnnounceBar() {
  const [promo, setPromo] = useState(null);

  useEffect(() => {
    api.get('/promo/first100').then(({ data }) => setPromo(data)).catch(() => {});
  }, []);

  const messages = promo?.active
    ? [[PartyPopper, `First 100 customers get 10% off their first order — only ${promo.remaining} spot${promo.remaining === 1 ? '' : 's'} left!`], ...MESSAGES]
    : MESSAGES;
  const items = [...messages, ...messages];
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
