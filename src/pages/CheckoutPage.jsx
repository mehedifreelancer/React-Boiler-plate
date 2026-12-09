import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useCheckout from '../hooks/useCheckout';
import useForm from '../hooks/useForm';
import FormField from '../components/FormField';
import OrderSummary from '../components/OrderSummary';
import ErrorMessage from '../components/ErrorMessage';
import { validateShipping } from '../utils/validation';
import { calcOrderTotals, DELIVERY_OPTIONS, PAYMENT_OPTIONS } from '../utils/orderTotals';
import { formatPrice } from '../utils/format';

export default function CheckoutPage() {
  const { items } = useCart();
  const { user } = useAuth();
  const { status, error, order, placeOrder, resetCheckout } = useCheckout();
  const { values, errors, handleChange, validate } = useForm(
    {
      fullName: user ? `${user.firstName} ${user.lastName}` : '',
      email: user?.email ?? '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      deliveryMethod: 'standard',
      paymentMethod: 'cod',
      notes: '',
    },
    validateShipping
  );

  const totals = calcOrderTotals(items, values.deliveryMethod);
  const placing = status === 'loading';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (items.length === 0 || !validate()) return;
    const { deliveryMethod, paymentMethod, ...shipping } = values;
    placeOrder({ items, shipping, deliveryMethod, paymentMethod, totals });
  };

  if (order) {
    return (
      <section className="empty-state">
        <div className="auth__icon" aria-hidden="true">✓</div>
        <h1>Order placed!</h1>
        <p className="muted">
          Order <b>#{order.id}</b> · {order.totalQuantity ?? totals.itemCount} items ·{' '}
          {formatPrice(order.total ?? totals.total)}
        </p>
        <Link to="/" className="btn btn--primary" onClick={resetCheckout}>
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/cart" className="back-link">
        ← Back to cart
      </Link>
      <h1>Checkout</h1>

      {!user && (
        <p className="alert alert--info">
          Have an account?{' '}
          <Link to="/signin" state={{ from: '/checkout' }}>
            Sign in
          </Link>{' '}
          for faster checkout, or continue as a guest.
        </p>
      )}

      <form className="checkout" onSubmit={handleSubmit} noValidate>
        <div className="checkout__main">
          <fieldset className="panel">
            <legend>Contact</legend>
            <FormField label="Full name" name="fullName" autoComplete="name"
              value={values.fullName} onChange={handleChange} error={errors.fullName} />
            <div className="field-row">
              <FormField label="Email" name="email" type="email" autoComplete="email"
                value={values.email} onChange={handleChange} error={errors.email} />
              <FormField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+880 1XXX-XXXXXX"
                value={values.phone} onChange={handleChange} error={errors.phone} />
            </div>
          </fieldset>

          <fieldset className="panel">
            <legend>Shipping address</legend>
            <FormField label="Address" name="address" autoComplete="street-address" placeholder="House, road, area"
              value={values.address} onChange={handleChange} error={errors.address} />
            <div className="field-row">
              <FormField label="City" name="city" autoComplete="address-level2"
                value={values.city} onChange={handleChange} error={errors.city} />
              <FormField label="Postal code" name="postalCode" autoComplete="postal-code"
                value={values.postalCode} onChange={handleChange} error={errors.postalCode} />
            </div>
          </fieldset>

          <fieldset className="panel">
            <legend>Delivery</legend>
            <div className="options">
              {DELIVERY_OPTIONS.map((option) => (
                <label key={option.value} className="option">
                  <input type="radio" name="deliveryMethod" value={option.value}
                    checked={values.deliveryMethod === option.value} onChange={handleChange} />
                  <span className="option__text">
                    <b>{option.label}</b>
                    <span className="muted">{option.note}</span>
                  </span>
                  <span className="option__price">{option.fee === 0 ? 'Free' : formatPrice(option.fee)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="panel">
            <legend>Payment</legend>
            <div className="options">
              {PAYMENT_OPTIONS.map((option) => (
                <label key={option.value} className="option">
                  <input type="radio" name="paymentMethod" value={option.value}
                    checked={values.paymentMethod === option.value} onChange={handleChange} />
                  <span className="option__text">
                    <b>{option.label}</b>
                  </span>
                </label>
              ))}
            </div>
            <FormField label="Order notes (optional)" name="notes" as="textarea" rows={3}
              value={values.notes} onChange={handleChange} />
          </fieldset>
        </div>

        <OrderSummary items={items} totals={totals}>
          {error && <ErrorMessage message={error} />}
          <button type="submit" className="btn btn--primary btn--block" disabled={placing || items.length === 0}>
            {placing ? 'Placing order…' : `Place order · ${formatPrice(totals.total)}`}
          </button>
        </OrderSummary>
      </form>
    </section>
  );
}
