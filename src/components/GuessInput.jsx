import { useState, useEffect, useRef } from 'react';
import { formatDisplayName } from '../api';
import './GuessInput.css';

export default function GuessInput({ onCheck, disabled, pokemonNames = [] }) {
  const [guess, setGuess] = useState('');
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!guess.trim() || disabled) {
      setSuggestions([]); setShowDropdown(false); return;
    }
    const q = guess.toLowerCase().replace(/\s+/g, '-');
    const startsWith = pokemonNames.filter(n => n.startsWith(q)).sort();
    const includes   = pokemonNames.filter(n => !n.startsWith(q) && n.includes(q)).sort();
    const combined   = [...startsWith, ...includes].slice(0, 8);
    setSuggestions(combined);
    setShowDropdown(combined.length > 0);
    setActiveIdx(-1);
  }, [guess, pokemonNames, disabled]);

  const doSubmit = (raw) => {
    const correct = onCheck(raw);
    if (!correct) {
      setFeedback('wrong'); setShake(true);
      setTimeout(() => { setShake(false); setFeedback(null); setGuess(''); inputRef.current?.focus(); }, 600);
    } else {
      setGuess(''); setSuggestions([]); setShowDropdown(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guess.trim() || disabled) return;
    setShowDropdown(false);
    doSubmit(guess);
  };

  const handleSuggestionClick = (name) => {
    setShowDropdown(false); setSuggestions([]);
    doSubmit(name);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter' && activeIdx >= 0) { e.preventDefault(); handleSuggestionClick(suggestions[activeIdx]); }
    else if (e.key === 'Escape') { setShowDropdown(false); setActiveIdx(-1); }
  };

  return (
    <div className="guess-container">
      <form className={`guess-form ${shake ? 'shake' : ''} ${feedback || ''}`} onSubmit={handleSubmit} id="guess-form">
        <div className="guess-input-wrapper">
          <span className="guess-icon">🔍</span>
          <input
            ref={inputRef}
            id="guess-input"
            type="text"
            className="guess-input"
            placeholder="Type Pokémon name..."
            value={guess}
            onChange={e => setGuess(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
            disabled={disabled}
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            autoFocus
          />
        </div>
        <button id="guess-submit-btn" type="submit" className="btn btn-primary guess-btn" disabled={disabled || !guess.trim()}>
          Submit
        </button>
      </form>

      {showDropdown && suggestions.length > 0 && (
        <div className="autocomplete-dropdown">
          {suggestions.map((name, i) => (
            <button
              key={name}
              type="button"
              className={`autocomplete-item ${i === activeIdx ? 'active' : ''}`}
              onMouseDown={() => handleSuggestionClick(name)}
            >
              <span className="ac-name">{formatDisplayName(name)}</span>
              <span className="ac-raw">{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
