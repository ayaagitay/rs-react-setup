import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section>
      <h1>404 - Page not found</h1>
      <p>This page does not exist.</p>
      <Link to="/?page=1">Back to catalog</Link>
    </section>
  );
}
