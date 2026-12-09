import { useDispatch } from "react-redux";

export default function QuantityControl({ value, min = 1, max = 99, onChange }) {

  const dispatch = useDispatch();
  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
      dispatch({ type: 'cart/incrementCount' });
    } 
  }
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
      dispatch({ type: 'cart/decrementCount' });
    }
  }
  return (
    <div className="qty">
      <button
        className="qty__btn"
        onClick={() => handleDecrement()}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="qty__value">{value}</span>
      <button
        className="qty__btn"
        onClick={() => handleIncrement()}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
