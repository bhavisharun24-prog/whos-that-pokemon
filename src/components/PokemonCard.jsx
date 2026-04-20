import './PokemonCard.css';

const TYPE_COLORS = {
  fire: '#FF6B35',
  water: '#4A90D9',
  grass: '#56A55D',
  electric: '#F7C52E',
  psychic: '#FF5E8A',
  ice: '#74CCE8',
  dragon: '#6E4FF1',
  dark: '#4A4060',
  fairy: '#FF87C0',
  fighting: '#C76B32',
  normal: '#9A9A8E',
  flying: '#87AADF',
  poison: '#A55DA5',
  ground: '#D4AA6A',
  rock: '#B8A038',
  bug: '#82A834',
  ghost: '#705898',
  steel: '#B8B8D0',
  default: '#888',
};

export default function PokemonCard({ pokemon, isRevealed, guessResult, revealMessage }) {
  if (!pokemon) return null;

  return (
    <div className={`pokemon-card card ${isRevealed ? 'revealed' : 'silhouette'} ${guessResult || ''}`}>
      {/* Question mark overlay */}
      {!isRevealed && (
        <div className="question-overlay">
          <span className="question-mark">?</span>
        </div>
      )}

      {/* Pokemon Image */}
      <div className={`pokemon-image-wrapper ${isRevealed ? 'animate-reveal' : ''}`}>
        <img
          src={pokemon.image}
          alt={isRevealed ? pokemon.name : 'Unknown Pokemon'}
          className="pokemon-image"
          draggable={false}
          loading="eager"
          decoding="sync"
        />
      </div>

      {/* Info Reveal Panel */}
      <div className={`pokemon-info ${isRevealed ? 'info-visible' : 'info-hidden'}`}>
        {isRevealed && (
          <>
            <h2 className="pokemon-name animate-fade-in-up">{pokemon.name}</h2>
            <div className="pokemon-meta animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="meta-badges">
                <span className="badge badge-gen">
                  🌍 {pokemon.generation}
                </span>
                <span className="badge badge-category">
                  📖 {pokemon.category}
                </span>
              </div>
              <div className="type-badges">
                {pokemon.types.map(type => (
                  <span
                    key={type}
                    className="type-badge"
                    style={{ background: TYPE_COLORS[type] || TYPE_COLORS.default }}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </span>
                ))}
              </div>
            </div>
            <div className="pokemon-id animate-fade-in" style={{ animationDelay: '0.2s' }}>
              #{String(pokemon.id).padStart(4, '0')}
            </div>
          </>
        )}

        {!isRevealed && (
          <div className="silhouette-prompt">
            <p>Who's that Pokemon?</p>
          </div>
        )}
      </div>
    </div>
  );
}
