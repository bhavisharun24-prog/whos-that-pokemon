import './Leaderboard.css';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ entries, onClose, playerName }) {
  const hasEntries = entries && entries.length > 0;

  return (
    <div className="leaderboard-screen animate-scale-in">
      <div className="leaderboard-card card">
        {/* Header */}
        <div className="leaderboard-header">
          <div className="leaderboard-title-row">
            <span className="leaderboard-trophy">🏆</span>
            <h2 className="leaderboard-title">Leaderboard</h2>
          </div>
          <p className="leaderboard-sub">Top Pokemon Trainers</p>
        </div>

        {/* Entries */}
        <div className="leaderboard-body">
          {!hasEntries ? (
            <div className="leaderboard-empty">
              <span className="empty-icon">😴</span>
              <p>No scores yet!</p>
              <p className="empty-sub">Play a game to appear here.</p>
            </div>
          ) : (
            <ol className="leaderboard-list">
              {entries.map((entry, i) => {
                const isMe = entry.name === playerName;
                const isTop3 = i < 3;
                return (
                  <li
                    key={i}
                    className={`leaderboard-entry ${isTop3 ? 'top-3' : ''} ${isMe ? 'is-me' : ''}`}
                    style={{ animationDelay: `${i * 0.06}s` }}
                  >
                    <div className="entry-rank">
                      {i < 3 ? (
                        <span className="medal">{MEDALS[i]}</span>
                      ) : (
                        <span className="rank-num">{i + 1}</span>
                      )}
                    </div>
                    <div className="entry-info">
                      <span className="entry-name">
                        {entry.name}
                        {isMe && <span className="you-tag">YOU</span>}
                      </span>
                      <span className="entry-date">
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className={`entry-score ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}`}>
                      {entry.score}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Footer */}
        <div className="leaderboard-footer">
          <button id="leaderboard-close-btn" className="btn btn-primary" onClick={onClose}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
