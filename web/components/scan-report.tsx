const findings = [
  ['medium', 'No DMARC policy, email can be forged'],
  ['medium', 'Content-Security-Policy missing'],
  ['low', 'Login page has no rate limiting'],
  ['low', 'HSTS not preload-ready'],
  ['info', '13 subdomains in certificate logs'],
];

/** A drawing of Scanflaw's public sample report. */
export function ScanReport() {
  return (
    <figure className="report">
      <div className="report-window">
        <p className="report-bar">Scan report for shop.example.com</p>
        <div className="report-score">
          <svg viewBox="0 0 120 120" role="img" aria-label="Score 74 out of 100, grade C">
            <circle cx="60" cy="60" r="50" pathLength="100" />
            <circle className="report-arc" cx="60" cy="60" r="50" pathLength="100" />
            <text x="60" y="66">74</text>
            <text className="report-grade" x="60" y="84">Grade C</text>
          </svg>
          <dl>
            {[['Critical', 0], ['High', 0], ['Medium', 2], ['Low', 2], ['Info', 1]].map(([name, count]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul>
          {findings.map(([level, text]) => (
            <li key={text}>
              <span data-level={level}>{level}</span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <figcaption>Sample report with invented data</figcaption>
    </figure>
  );
}
