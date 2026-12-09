import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useForm from '../hooks/useForm';
import FormField from '../components/FormField';
import PasswordField from '../components/PasswordField';
import { validateSignIn } from '../utils/validation';

const DEMO_ACCOUNT = { username: 'emilys', password: 'emilyspass' };

export default function SignInPage() {
  const { user, status, error, signIn, clearError } = useAuth();
  const { values, errors, handleChange, validate, setFields } = useForm(
    { username: '', password: '', remember: true },
    validateSignIn
  );
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from ?? '/';
  const loading = status === 'loading';

  // Signed in (now or already) → go back to where the user came from.
  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const onChange = (event) => {
    if (error) clearError();
    handleChange(event);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    signIn({ username: values.username.trim(), password: values.password, remember: values.remember });
  };

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1>Sign in</h1>
        <p className="muted auth__lead">Welcome back! Sign in to check out faster.</p>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <FormField
          label="Username"
          name="username"
          autoComplete="username"
          value={values.username}
          onChange={onChange}
          error={errors.username}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={onChange}
          error={errors.password}
        />

        <label className="check">
          <input type="checkbox" name="remember" checked={values.remember} onChange={onChange} />
          Remember me
        </label>

        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <div className="auth__demo">
          <span className="muted">
            Test account: <code>{DEMO_ACCOUNT.username}</code> / <code>{DEMO_ACCOUNT.password}</code>
          </span>
          <button type="button" className="btn btn--link" onClick={() => setFields(DEMO_ACCOUNT)}>
            Fill
          </button>
        </div>

        <p className="auth__switch muted">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </section>
  );
}
