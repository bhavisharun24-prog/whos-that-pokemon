import { useState, useEffect } from 'react';
import { fetchTypePool } from '../api';
import './CategorySelector.css';

const GENERATIONS = [
  { label: 'All',      range: [1, 1025], emoji: '🎲' },
  { label: 'Gen I',    range: [1, 151],   emoji: '1️⃣' },
  { label: 'Gen II',   range: [152, 251],  emoji: '2️⃣' },
  { label: 'Gen III',  range: [252, 386],  emoji: '3️⃣' },
  { label: 'Gen IV',   range: [387, 493],  emoji: '4️⃣' },
  { label: 'Gen V',    range: [494, 649],  emoji: '5️⃣' },
  { label: 'Gen VI',   range: [650, 721],  emoji: '6️⃣' },
  { label: 'Gen VII',  range: [722, 809],  emoji: '7️⃣' },
  { label: 'Gen VIII', range: [810, 905],  emoji: '8️⃣' },
  { label: 'Gen IX',   range: [906, 1025], emoji: '9️⃣' },
];

const TYPES = [
  { name: 'fire',     emoji: '🔥', color: '#FF6B35' },
  { name: 'water',    emoji: '💧', color: '#4A90D9' },
  { name: 'grass',    emoji: '🌿', color: '#56A55D' },
  { name: 'electric', emoji: '⚡', color: '#F7C52E' },
  { name: 'psychic',  emoji: '🔮', color: '#FF5E8A' },
  { name: 'ice',      emoji: '❄️', color: '#74CCE8' },
  { name: 'dragon',   emoji: '🐉', color: '#6E4FF1' },
  { name: 'dark',     emoji: '🌙', color: '#4A4060' },
  { name: 'fairy',    emoji: '🧚', color: '#FF87C0' },
  { name: 'fighting', emoji: '👊', color: '#C76B32' },
  { name: 'normal',   emoji: '⭐', color: '#9A9A8E' },
  { name: 'flying',   emoji: '🌪️', color: '#87AADF' },
  { name: 'poison',   emoji: '☠️', color: '#A55DA5' },
  { name: 'ground',   emoji: '🏔️', color: '#D4AA6A' },
  { name: 'rock',     emoji: '🪨', color: '#B8A038' },
  { name: 'bug',      emoji: '🐛', color: '#82A834' },
  { name: 'ghost',    emoji: '👻', color: '#705898' },
  { name: 'steel',    emoji: '⚙️', color: '#B8B8D0' },
];

export default function CategorySelector({ filter, onChange }) {
  const [loadingType, setLoadingType] = useState(false);

  const selectMode = (mode) => {
    if (mode === 'random') {
      onChange({ mode: 'random', generation: 'All', genRange: [1, 1025], type: '', typeIds: [] });
    } else if (mode === 'generation') {
      onChange({ ...filter, mode: 'generation', generation: 'Gen I', genRange: [1, 151] });
    } else if (mode === 'type') {
      handleTypeSelect(TYPES[0].name);
    }
  };

  const handleGenSelect = (gen) => {
    onChange({ ...filter, mode: 'generation', generation: gen.label, genRange: gen.range });
  };

  const handleTypeSelect = async (typeName) => {
    setLoadingType(true);
    try {
      const typeIds = await fetchTypePool(typeName);
      onChange({ ...filter, mode: 'type', type: typeName, typeIds });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingType(false);
    }
  };

  return (
    <div className="category-selector card">
      <div className="cat-header">
        <h3 className="cat-title">🎯 Filter Pokémon</h3>
        <p className="cat-sub">Choose a category to customize your challenge</p>
      </div>

      <div className="cat-mode-tabs">
        <button
          id="mode-random"
          className={`mode-tab ${filter.mode === 'random' ? 'active' : ''}`}
          onClick={() => selectMode('random')}
        >🎲 Random</button>
        <button
          id="mode-generation"
          className={`mode-tab ${filter.mode === 'generation' ? 'active' : ''}`}
          onClick={() => selectMode('generation')}
        >🌍 Generation</button>
        <button
          id="mode-type"
          className={`mode-tab ${filter.mode === 'type' ? 'active' : ''}`}
          onClick={() => selectMode('type')}
        >⚡ Type</button>
      </div>

      {filter.mode === 'random' && (
        <p className="cat-random-msg">Playing with all <strong>1025+</strong> Pokémon across all 9 generations. Good luck!</p>
      )}

      {filter.mode === 'generation' && (
        <div className="cat-gen-grid">
          {GENERATIONS.map(gen => (
            <button
              key={gen.label}
              className={`gen-pill ${filter.generation === gen.label ? 'selected' : ''}`}
              onClick={() => handleGenSelect(gen)}
            >
              <span>{gen.emoji}</span>
              <span>{gen.label}</span>
            </button>
          ))}
        </div>
      )}

      {filter.mode === 'type' && (
        <div className="cat-type-section">
          {loadingType && <div className="cat-loading">⏳ Loading type pool...</div>}
          <div className="cat-type-grid">
            {TYPES.map(t => (
              <button
                key={t.name}
                className={`type-chip ${filter.type === t.name ? 'selected' : ''}`}
                style={{
                  '--type-color': t.color,
                  background: filter.type === t.name ? t.color : 'transparent',
                  borderColor: t.color,
                  color: filter.type === t.name ? 'white' : t.color,
                }}
                onClick={() => handleTypeSelect(t.name)}
                disabled={loadingType}
              >
                <span>{t.emoji}</span>
                <span>{t.name.charAt(0).toUpperCase() + t.name.slice(1)}</span>
              </button>
            ))}
          </div>
          {filter.typeIds.length > 0 && (
            <p className="type-count">
              🎯 <strong>{filter.typeIds.length}</strong> {filter.type} Pokémon available
            </p>
          )}
        </div>
      )}
    </div>
  );
}
