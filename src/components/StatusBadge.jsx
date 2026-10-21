/** Same `.status-badge .s-*` classes the demo used for order status pills. */
export default function StatusBadge({ status }) {
  const cls = 's-' + String(status).toLowerCase().replace(/ /g, '');
  return <span className={`status-badge ${cls}`}>{status}</span>;
}
