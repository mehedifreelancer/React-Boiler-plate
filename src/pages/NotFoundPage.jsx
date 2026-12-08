import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="empty-state">
      <h1>404 — Page not found</h1>
      <Link to="/" className="btn btn--primary">
        Go home
      </Link>
    </section>
  );
}
