import React from 'react';
import useLiveQueue from '../../hooks/useLiveQueue';
import '../../styles/QueueCard.css';

// Live-updating wait time card. Uses HTTP polling every 10s by default -
// swap mode to 'sse' to try the Server-Sent-Events version instead.
const QueueCard = () => {
  const { stats, isLoading, error } = useLiveQueue({ mode: 'poll', intervalMs: 10000 });

  const wait = stats?.estimatedWaitMinutes ?? null;

  const getMoodLabel = (minutes) => {
    if (minutes === null) return { label: '...', tone: 'neutral' };
    if (minutes <= 5) return { label: 'Quiet right now', tone: 'good' };
    if (minutes <= 15) return { label: 'Moderate rush', tone: 'medium' };
    return { label: 'Busy - grab a pre-order slot', tone: 'busy' };
  };

  const mood = getMoodLabel(wait);

  return (
    <div className={`queue-card queue-card--${mood.tone}`}>
      <div className="queue-card-top">
        <span className="queue-card-live-dot" /> LIVE
      </div>

      <div className="queue-card-wait">
        {isLoading ? '—' : wait}
        <span className="queue-card-unit">min</span>
      </div>
      <p className="queue-card-label">Estimated wait if you order now</p>

      <div className="queue-card-stats">
        <div>
          <strong>{stats?.activePendingCount ?? 0}</strong>
          <span>waiting</span>
        </div>
        <div>
          <strong>{stats?.activePreparingCount ?? 0}</strong>
          <span>cooking</span>
        </div>
      </div>

      <p className={`queue-card-mood queue-card-mood--${mood.tone}`}>{mood.label}</p>
      {error && <p className="queue-card-error">{error}</p>}
    </div>
  );
};

export default QueueCard;
