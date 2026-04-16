import { useState } from 'react';
import './NameEntry.css';

const TRAINER_SUGGESTIONS = ['Ash', 'Misty', 'Brock', 'Gary', 'May', 'Dawn', 'Iris', 'Serena'];

export default function NameEntry({ onStart, onCancel }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onStart(name.trim() || 'Trainer');
  };

  return (
    <div className="name-entry-screen animate-scale-in">
      <div className="name-entry-card card">
        {/* Decorative Pokeball */}
        <div className="name-pokeball">
          <div className="npb-top" />
          <div className="npb-band" />
          <div className="npb-bottom" />
          <div className="npb-center" />
        </div>

        <h2 className="name-entry-title">Enter Your Name</h2>
        <p className="name-entry-sub">Your name will appear on the leaderboard</p>

        <form className="name-form" onSubmit={handleSubmit} id="name-form">
          <div className="name-input-wrapper">
            <span className="name-input-icon">🎮</span>
            <input
              id="name-input"
              type="text"
              className="name-input"
              placeholder="Your trainer name..."
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={20}
              autoFocus
              autoComplete="off"
            />
          </div>

          <div className="name-suggestions">
            <span className="suggestions-label">Quick picks:</span>
            <div className="suggestion-pills">
              {TRAINER_SUGGESTIONS.map(s => (
                <button
                  key={s}
                  type="button"
                  className="suggestion-pill"
                  onClick={() => setName(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="name-actions">
            <button
              id="start-game-btn"
              type="submit"
              className="btn btn-primary btn-lg"
            >
              ▶ Start Game
            </button>
            <button
              id="cancel-name-btn"
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
