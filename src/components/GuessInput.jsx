import { useState, useEffect, useRef, useMemo } from 'react';
import { formatDisplayName } from '../api';
import './GuessInput.css';

export default function GuessInput({ onCheck, disabled, pokemonNames = [] }) {
  const [guess, setGuess] = useState('');
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef(null);

  // Memoize suggestions to prevent recalculation on every render
  const suggestions = useMemo(() => {
    const q = guess.toLowerCase().trim().replace(/\s+/g, '-');
    if (!q || disabled) return [];

    const startsWith = [];
    const includes = [];

    for (const name of pokemonNames) {
      if (name.startsWith(q)) {
        startsWith.push(name);
      } else if (name.includes(q)) {
        includes.push(name);
      }
      // Once we have enough suggestions, we can stop if we want, 
      // but even with 1025 names, this simple loop is extremely fast.
    }

    return [...startsWith.sort(), ...includes.sort()].slice(0, 8);
  }, [guess, pokemonNames, disabled]);

  useEffect(() => {
    setShowDropdown(suggestions.length > 0);
    setActiveIdx(-1);
  }, [suggestions]);


  const doSubmit = (raw) => {
    const correct = onCheck(raw);
    if (!correct) {
      setFeedback('wrong'); setShake(true);
      setTimeout(() => { setShake(false); setFeedback(null); setGuess(''); inputRef.current?.focus(); }, 600);
    } else {
      setGuess(''); setShowDropdown(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guess.trim() || disabled) return;
    setShowDropdown(false);
    doSubmit(guess);
  };

  const handleSuggestionClick = (name) => {
    setShowDropdown(false);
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
