import { Link } from 'react-router-dom';

/** `.page-header` band used at the top of every inner page (Shop, About, etc). */
export default function PageHeader({ crumb, eyebrow, title, children }) {
  return (
    <div className="page-header">
      <div className="container">
        <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span>{crumb}</span></div>
        {eyebrow && <span className="eyebrow" style={{ justifyContent: 'center' }}>{eyebrow}</span>}
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}
