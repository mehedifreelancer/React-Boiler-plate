import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useForm from '../hooks/useForm';
import FormField from '../components/FormField';
import PasswordField from '../components/PasswordField';
import { validateSignUp } from '../utils/validation';

const INITIAL = {
  firstName: '', lastName: '', email: '', username: '',
  password: '', confirmPassword: '', acceptTerms: false,
};

export default function SignUpPage() {
  const { status, error, registered, signUp, clearError } = useAuth();
  const { values, errors, handleChange, validate } = useForm(INITIAL, validateSignUp);
  const loading = status === 'loading';

  const onChange = (event) => {
    if (error) clearError();
    handleChange(event);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    const { firstName, lastName, email, username, password } = values;
    signUp({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      username: username.trim(),
      password,
    });
  };

  if (registered) {
    return (
      <section className="auth">
        <div className="auth__card auth__done">
          <div className="auth__icon" aria-hidden="true">✓</div>
          <h1>Account created</h1>
          <p className="muted">
            Welcome, {registered.firstName}! Your username is <b>@{registered.username}</b>.
          </p>
          <p className="muted small">
            DummyJSON does not save new users, so sign in with the test account to continue.
          </p>
          <Link to="/signin" className="btn btn--primary btn--block">
            Go to sign in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1>Create account</h1>
        <p className="muted auth__lead">It takes less than a minute.</p>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <div className="field-row">
          <FormField label="First name" name="firstName" autoComplete="given-name"
            value={values.firstName} onChange={onChange} error={errors.firstName} />
          <FormField label="Last name" name="lastName" autoComplete="family-name"
            value={values.lastName} onChange={onChange} error={errors.lastName} />
        </div>
        <FormField label="Email" name="email" type="email" autoComplete="email"
          value={values.email} onChange={onChange} error={errors.email} />
        <FormField label="Username" name="username" autoComplete="username"
          value={values.username} onChange={onChange} error={errors.username} />
        <PasswordField label="Password" name="password" autoComplete="new-password"
          value={values.password} onChange={onChange} error={errors.password} hint="At least 6 characters" />
        <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password"
          value={values.confirmPassword} onChange={onChange} error={errors.confirmPassword} />

        <label className={`check ${errors.acceptTerms ? 'check--error' : ''}`}>
          <input type="checkbox" name="acceptTerms" checked={values.acceptTerms} onChange={onChange} />
          I agree to the terms and privacy policy
        </label>
        {errors.acceptTerms && <span className="field__error">{errors.acceptTerms}</span>}

        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="auth__switch muted">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </form>
    </section>
  );
}
