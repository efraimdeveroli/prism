'use client';

import React, { useState } from 'react';
import { shortAddr } from '@/lib/format';

interface CopyCAProps {
  ca: string;
  compact?: boolean;
  label?: string;
}

export function CopyCA({ ca, compact = false, label = 'CA' }: CopyCAProps) {
  const [copied, setCopied] = useState(false);

  // No contract address yet: show the spot where it will go.
  if (!ca) {
    return (
      <span className={`ca-pill ca-empty${compact ? ' ca-compact' : ''}`} title="Contract address will be posted here">
        <span className="ca-key">{label}</span>
        <span className="ca-val num">TBA</span>
      </span>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ca);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ca;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`ca-pill${compact ? ' ca-compact' : ''}${copied ? ' ca-done' : ''}`}
      title="Copy contract address"
    >
      <span className="ca-key">{label}</span>
      {compact ? (
        <span className="ca-val num">{shortAddr(ca, 4, 4)}</span>
      ) : (
        <>
          <span className="ca-val ca-full num">{ca}</span>
          <span className="ca-val ca-short num">{shortAddr(ca, 6, 6)}</span>
        </>
      )}
      <span className="ca-ico" aria-hidden="true">
        {copied ? '✓' : '⧉'}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  );
}
