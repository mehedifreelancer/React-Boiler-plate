import { useState } from 'react';

/**
 * Local form state + field errors. Typing in a form is UI state,
 * so it stays in useState — only the RESULT of submitting goes to Redux.
 *
 *   const { values, errors, handleChange, validate, setFields } = useForm(initialValues, validateFn);
 *   <input name="email" value={values.email} onChange={handleChange} />
 *   onSubmit: if (!validate()) return;
 */
export default function useForm(initialValues, validateFn) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  // Set some fields at once and clear their errors (e.g. "Fill demo account").
  const setFields = (fields) => {
    setValues((prev) => ({ ...prev, ...fields }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(fields).forEach((name) => delete next[name]);
      return next;
    });
  };

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    setFields({ [name]: type === 'checkbox' ? checked : value });
  };

  const validate = () => {
    const nextErrors = validateFn(values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  return { values, errors, handleChange, validate, setFields };
}
