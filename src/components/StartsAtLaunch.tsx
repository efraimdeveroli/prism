import React from 'react';
import Link from 'next/link';

interface StartsAtLaunchProps {
  title: string;
  body: string;
  items: { label: string; note: string }[];
}

// Shown in place of live numbers before anything has launched.
export function StartsAtLaunch({ title, body, items }: StartsAtLaunchProps) {
  return (
    <section className="panel starts-panel">
      <div className="starts-head">
        <span className="prelaunch-badge">
          <span className="live-dot" /> Starts with the first launch
        </span>
        <h2 className="h2">{title}</h2>
        <p className="muted">{body}</p>
      </div>
      <div className="starts-grid">
        {items.map((it) => (
          <div key={it.label} className="starts-cell">
            <span className="meta-label">{it.label}</span>
            <strong className="num">—</strong>
            <span className="meta-label">{it.note}</span>
          </div>
        ))}
      </div>
      <div>
        <Link href="/launch" className="btn btn-primary">
          Be the first to launch
        </Link>
      </div>
    </section>
  );
}
