import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Ban, Info } from 'lucide-react';
import api from '../../../api/client';
import Pagination from '../../../components/Pagination';

const PER_PAGE = 15;

const EVENT_META = {
  login_success: { label: 'Login success', icon: CheckCircle2, color: 'var(--success)' },
  login_failed: { label: 'Login failed', icon: AlertTriangle, color: 'var(--rose-dark)' },
  rate_limited: { label: 'Rate limited', icon: Ban, color: '#8a3030' },
};

/** Read-only view of security_events — failed/successful logins and rate-limit blocks, newest first. */
export default function SecurityPanel() {
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/admin/security-events').then((r) => setEvents(r.data.events));
  }, []);

  const totalPages = Math.max(1, Math.ceil(events.length / PER_PAGE));
  const paged = events.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="admin-panel active" data-panel="security">
      <div className="admin-panel-head">
        <h2>Security Log</h2>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>
        Recent login activity and rate-limit blocks — the last 200 events, newest first. A burst of "Login failed" for one email,
        or repeated "Rate limited" entries from one IP, is worth investigating.
      </p>

      {paged.map((e) => {
        const meta = EVENT_META[e.event_type] || { label: e.event_type, icon: Info, color: 'var(--ink-faint)' };
        const Icon = meta.icon;
        return (
          <div className="admin-item-row" key={e.id}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: 'var(--cream-soft)', color: meta.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.95rem',
            }}>
              <Icon className="ico-svg" />
            </div>
            <div className="info">
              <strong>{meta.label}</strong>
              <span>{e.email || e.detail || '—'} · {e.ip_address || 'unknown IP'}</span>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-faint)', flexShrink: 0 }}>
              {new Date(e.created_at).toLocaleString('en-IN')}
            </span>
          </div>
        );
      })}
      {!events.length && <p style={{ color: 'var(--ink-faint)' }}>No security events recorded yet.</p>}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
