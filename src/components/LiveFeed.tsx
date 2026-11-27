'use client';

import React, { useEffect, useState } from 'react';
import { FeedEvent } from '@/lib/types';
import { shortAddr, timeAgo } from '@/lib/format';

interface LiveFeedProps {
  events: FeedEvent[];
  emptyText?: string;
  limit?: number;
}

const CHANNEL_LABEL: Record<FeedEvent['channel'], string> = {
  flare: 'Flare',
  scatter: 'Scatter',
  depth: 'Depth',
};

export function LiveFeed({ events, emptyText = 'No on-chain activity yet.', limit = 10 }: LiveFeedProps) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const init = setTimeout(tick, 0);
    const id = setInterval(tick, 5000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, []);

  const visible = events.slice(0, limit);

  if (visible.length === 0) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <div className="feed-list">
      {visible.map((ev) => (
        <div key={ev.id} className="feed-row">
          <div className="feed-left">
            <span className={`ch-dot ch-${ev.channel}`} aria-hidden="true" />
            <span className={`ch-tag ch-${ev.channel}`}>{CHANNEL_LABEL[ev.channel]}</span>
            <span className="feed-summary">{ev.summary}</span>
          </div>
          <div className="feed-right">
            <a
              href={`https://solscan.io/tx/${ev.tx}`}
              target="_blank"
              rel="noreferrer"
              className="tx-link num"
              title="View on Solscan"
            >
              {shortAddr(ev.tx, 5, 4)} ↗
            </a>
            <span className="feed-time num">{timeAgo(ev.timestamp, now)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
