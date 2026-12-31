import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="missing band">
      <h1>This page doesn’t exist</h1>
      <p className="lead">The link may be old. The work is all on the home page.</p>
      <p className="actions"><Link className="button" href="/">Go to the home page</Link></p>
    </section>
  );
}
