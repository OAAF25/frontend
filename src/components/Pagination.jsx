/** Reusable numbered pagination — bottom-right of whatever list it's placed under. */
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="admin-pagination">
      <button type="button" className="pagination-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <i className="fa-solid fa-chevron-left"></i>
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" className={`pagination-btn${n === page ? ' active' : ''}`} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
      <button type="button" className="pagination-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        <i className="fa-solid fa-chevron-right"></i>
      </button>
    </div>
  );
}
