const MESSAGES = [
  ['fa-sparkles', 'New prices are live — Mini Pouches from ₹15/pc'],
  ['fa-gem', 'Bulk orders from ₹12/pc'],
  ['fa-ribbon', 'DM to customize your pouch today'],
  ['fa-truck-fast', 'Ships Pan-India'],
];

/** Scrolling marquee bar above the header — doubled list for a seamless loop, same as the demo. */
export default function AnnounceBar() {
  const items = [...MESSAGES, ...MESSAGES];
  return (
    <div className="announce">
      <div className="announce-track">
        {items.map(([icon, text], i) => (
          <span key={i}><i className={`fa-solid ${icon}`}></i> {text}</span>
        ))}
      </div>
    </div>
  );
}
