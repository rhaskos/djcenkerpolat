import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80vh] flex-col justify-center gap-8 pt-32">
      <p className="label text-accent">404</p>
      <h1 className="h-section">Page not found</h1>
      <p className="text-muted">Bu sayfa bulunamadı.</p>
      <Link href="/" className="btn-line self-start">Home</Link>
    </section>
  );
}
