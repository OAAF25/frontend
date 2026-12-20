import { Fragment } from 'react';
import { XCircle, Check } from 'lucide-react';

const STATUS_FLOW = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrderStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#8a3030', fontWeight: 600, fontSize: '0.88rem' }}>
        <XCircle className="ico-svg" /> This order was cancelled.
      </div>
    );
  }
  const currentIndex = STATUS_FLOW.indexOf(status);
  return (
    <div className="order-stepper">
      {STATUS_FLOW.map((step, i) => (
        <Fragment key={step}>
          <div className={`step ${i < currentIndex ? 'done' : i === currentIndex ? 'current' : ''}`}>
            <span className="dot">{i < currentIndex ? <Check className="ico-svg" /> : i + 1}</span>
            <span className="label">{step}</span>
          </div>
          {i < STATUS_FLOW.length - 1 && <div className={`bar ${i < currentIndex ? 'done' : ''}`}></div>}
        </Fragment>
      ))}
    </div>
  );
}
