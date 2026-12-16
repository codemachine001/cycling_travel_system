export default function HomePage() {
  return (
    <main>
      <h1>單車旅行系統 / Cycling Travel</h1>
      <p>
        Phase 1 scaffold — Shenzhen &amp; Hong Kong routes coming next. This page
        confirms the web app boots for Wan / Muse local preview.
      </p>
      <ul>
        <li>Product: <code>docs/product/</code></li>
        <li>Preview help: <code>docs/runbooks/preview-for-wan.md</code></li>
        <li>API health (when running): <code>http://localhost:4000/api/v1/healthz</code></li>
        <li>Mobile apps: reserved at <code>apps/mobile</code></li>
      </ul>
      <span className="badge">npm run dev · localhost:3000</span>
    </main>
  );
}
