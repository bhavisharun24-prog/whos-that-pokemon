import { useState, useEffect, useRef, useCallback } from 'react';
import {
  fetchPokemon, getRandomPokemonId, prefetchPokemon, preloadImage,
  saveScore, getLeaderboard, fetchAllPokemonNames, getRandomIdForFilter
} from './api';
import PokemonCard from './components/PokemonCard';
import GuessInput from './components/GuessInput';
import Timer from './components/Timer';
import Leaderboard from './components/Leaderboard';
import NameEntry from './components/NameEntry';
import CategorySelector from './components/CategorySelector';
import './App.css';

const GAME_STATES = {
  HOME: 'HOME', NAME_ENTRY: 'NAME_ENTRY', LOADING: 'LOADING',
  PLAYING: 'PLAYING', REVEALED: 'REVEALED', GAME_OVER: 'GAME_OVER', LEADERBOARD: 'LEADERBOARD',
};

const TIMER_DURATION = 12;
const DEFAULT_FILTER = { mode: 'random', generation: 'All', genRange: [1, 1025], type: '', typeIds: [] };

export default function App() {
  const [gameState, setGameState]       = useState(GAME_STATES.HOME);
  const [currentPokemon, setPokemon]    = useState(null);
  const [score, setScore]               = useState(0);
  const [streak, setStreak]             = useState(0);
  const [round, setRound]               = useState(0);
  const [playerName, setPlayerName]     = useState('');
  const [guessResult, setGuessResult]   = useState(null);
  const [isRevealed, setIsRevealed]     = useState(false);
  const [leaderboard, setLeaderboard]   = useState([]);
  const [revealMessage, setRevealMsg]   = useState('');
  const [timerActive, setTimerActive]   = useState(false);
  const [timerKey, setTimerKey]         = useState(0);
  const [highScore, setHighScore]       = useState(0);
  const [pokemonNames, setNames]        = useState([]);
  const [homeFilter, setHomeFilter]     = useState(DEFAULT_FILTER);
  const [isTimeUp, setIsTimeUp]         = useState(false);

  const isRevealedRef   = useRef(false);
  const activeFilterRef = useRef(DEFAULT_FILTER);
  const prefetchQueueRef = useRef([]);

  // On mount: load leaderboard + all pokemon names for autocomplete
  useEffect(() => {
    const lb = getLeaderboard();
    setLeaderboard(lb);
    if (lb.length > 0) setHighScore(lb[0].score);
    fetchAllPokemonNames().then(setNames).catch(console.error);
  }, []);

  // Pre-fill the prefetch queue when the home filter changes
  useEffect(() => {
    if (gameState === GAME_STATES.HOME) {
      prefetchQueueRef.current = [];
      for (let i = 0; i < 3; i++) {
        const nextId = getRandomIdForFilter(homeFilter);
        prefetchQueueRef.current.push(nextId);
        prefetchPokemon(nextId);
      }
    }
  }, [homeFilter, gameState]);

  const getNextId = useCallback(() => getRandomIdForFilter(activeFilterRef.current), []);

  const loadPokemon = useCallback(async () => {
    setGameState(GAME_STATES.LOADING);
    setIsRevealed(false);
    setGuessResult(null);
    setIsTimeUp(false);
    isRevealedRef.current = false;
    
    let id;
    if (prefetchQueueRef.current.length > 0) {
      id = prefetchQueueRef.current.shift();
    } else {
      id = getNextId();
    }

    // Refill the queue for multiple rounds pipelining
    while (prefetchQueueRef.current.length < 3) {
      let nextId;
      let attempts = 0;
      do {
        nextId = getNextId();
        attempts++;
      } while (
        attempts < 10 &&
        (prefetchQueueRef.current.includes(nextId) || nextId === id)
      );
      prefetchQueueRef.current.push(nextId);
      prefetchPokemon(nextId);
    }

    try {
      const pokemon = await fetchPokemon(id);
      // Wait for the image to fully load before showing the game screen
      // so there is zero pop/lag when the card appears.
      if (pokemon.image) await preloadImage(pokemon.image);
      setPokemon(pokemon);
      setTimerKey(k => k + 1);
      setTimerActive(true);
      setGameState(GAME_STATES.PLAYING);
    } catch (err) {
      console.error(err);
      loadPokemon(); // retry with different id
    }
  }, [getNextId]);

  const startGame = useCallback((name) => {
    activeFilterRef.current = homeFilter;
    setPlayerName(name);
    setScore(0); setStreak(0); setRound(1);
    loadPokemon();
  }, [homeFilter, loadPokemon]);

  const handleReveal = useCallback((result, message) => {
    if (isRevealedRef.current) return;
    isRevealedRef.current = true;
    setTimerActive(false);
    setIsRevealed(true);
    setGuessResult(result);
    setRevealMsg(message);
    setGameState(GAME_STATES.REVEALED);
    if (result === 'correct') { setScore(s => s + 1); setStreak(s => s + 1); }
    else setStreak(0);
  }, []);

  const handleTimerEnd = useCallback(() => {
    if (isRevealedRef.current) return;
    setIsTimeUp(true);
    handleReveal('wrong', "Time's up!");
  }, [handleReveal]);

  const handleCheck = useCallback((guess) => {
    if (!currentPokemon || isRevealedRef.current) return false;
    const norm = s => s.toLowerCase().replace(/[\s\-]/g, '');
    if (norm(guess) === norm(currentPokemon.nameRaw) || norm(guess) === norm(currentPokemon.name)) {
      handleReveal('correct', 'Correct! 🎉');
      return true;
    }
    return false;
  }, [currentPokemon, handleReveal]);

  // Change 1: User manually clicks Next after correct guess
  const handleNext = useCallback(() => {
    setRound(r => r + 1);
    loadPokemon();
  }, [loadPokemon]);

  // Manual transition to game over
  const handleGameOver = useCallback(() => {
    const lb = saveScore(playerName, score);
    setLeaderboard(lb);
    if (lb.length > 0) setHighScore(lb[0].score);
    setGameState(GAME_STATES.GAME_OVER);
  }, [playerName, score]);

  const goHome = () => { setGameState(GAME_STATES.HOME); setPokemon(null); setScore(0); setStreak(0); };
  const showLeaderboard = () => { setLeaderboard(getLeaderboard()); setGameState(GAME_STATES.LEADERBOARD); };

  return (
    <div className="pokeball-bg">
      <div className="pokeball-divider" />
      <div className="pokeball-circle-deco" />
      <div className="pokeball-ring-deco" style={{ width: 200, height: 200 }} />
      <div className="pokeball-ring-deco" style={{ width: 400, height: 400 }} />
      <div className="pokeball-ring-deco" style={{ width: 700, height: 700 }} />

      <div className="content-wrapper">
        <header className="app-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            {/* Change 5: Title with apostrophe + accent */}
            <span className="logo-text">Who's That Pokémon?</span>
          </div>
          <div className="header-right">
            {highScore > 0 && (
              <div className="high-score-badge"><span>🏆</span><span>Best: {highScore}</span></div>
            )}
            {(gameState === GAME_STATES.HOME || gameState === GAME_STATES.LEADERBOARD) && (
              <button id="leaderboard-btn" className="btn btn-secondary" onClick={showLeaderboard}>🏆 Leaderboard</button>
            )}
            {![GAME_STATES.HOME, GAME_STATES.LEADERBOARD, GAME_STATES.NAME_ENTRY].includes(gameState) && (
              <button id="home-btn" className="btn btn-ghost" onClick={goHome}>← Home</button>
            )}
          </div>
        </header>

        <main className="app-main">

          {/* ── HOME ── */}
          {gameState === GAME_STATES.HOME && (
            <div className="home-screen animate-fade-in-up">
              <div className="home-hero">
                <div className="pokeball-icon-large">
                  <div className="pb-top" /><div className="pb-band" /><div className="pb-bottom" /><div className="pb-center" />
                </div>
                {/* Change 5 */}
                <h1 className="home-title">Who's That <span className="text-highlight">Pokémon?</span></h1>
                {/* Change 2: subtitle now uses dark color - visible on white bg */}
                <p className="home-subtitle">
                  Test your Pokémon knowledge! Identify the Pokémon from its silhouette before the 10-second timer runs out.
                </p>
                <div className="home-actions">
                  <button id="play-btn" className="btn btn-primary btn-lg" onClick={() => setGameState(GAME_STATES.NAME_ENTRY)}>▶ Play Now</button>
                  <button id="home-leaderboard-btn" className="btn btn-secondary btn-lg" onClick={showLeaderboard}>🏆 Leaderboard</button>
                </div>
              </div>

              {/* Change 4: Category Selector */}
              <CategorySelector filter={homeFilter} onChange={setHomeFilter} />

            </div>
          )}

          {/* ── NAME ENTRY ── */}
          {gameState === GAME_STATES.NAME_ENTRY && (
            <NameEntry onStart={startGame} onCancel={goHome} />
          )}

          {/* ── LOADING ── */}
          {gameState === GAME_STATES.LOADING && (
            <div className="loading-screen animate-fade-in">
              <div className="loading-pokeball">
                <div className="loading-pb-top" /><div className="loading-pb-band" />
                <div className="loading-pb-bottom" /><div className="loading-pb-center" />
              </div>
              <p className="loading-text">Loading Pokémon...</p>
            </div>
          )}

          {/* ── PLAYING / REVEALED ── */}
          {(gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.REVEALED) && currentPokemon && (
            <div className="game-screen">
              <div className="game-hud">
                <div className="hud-item">
                  <span className="hud-label">Round</span>
                  <span className="hud-value">{round}</span>
                </div>
                <div className="hud-center">
                  <Timer key={timerKey} duration={TIMER_DURATION} active={timerActive} onEnd={handleTimerEnd} />
                </div>
                <div className="hud-item">
                  <span className="hud-label">Score</span>
                  <span className="hud-value">{score}</span>
                </div>
              </div>

              {streak >= 3 && !isRevealed && (
                <div className="streak-banner animate-bounce-in">🔥 {streak} Pokémon Streak!</div>
              )}

              <PokemonCard pokemon={currentPokemon} isRevealed={isRevealed} guessResult={guessResult} revealMessage={revealMessage} />

              {/* PLAYING: guess input */}
              {gameState === GAME_STATES.PLAYING && (
                <GuessInput onCheck={handleCheck} disabled={isRevealed} pokemonNames={pokemonNames} />
              )}

              {/* Change 1: REVEALED state — wait for Next click (correct), or auto-countdown (wrong) */}
              {gameState === GAME_STATES.REVEALED && (
                <div className="revealed-actions animate-fade-in-up">
                  <div className={`reveal-result animate-bounce-in ${guessResult}`}>
                    {guessResult === 'correct' ? '✅ ' : '❌ '}
                    {revealMessage}
                  </div>
                  {guessResult === 'correct' && (
                    <button id="next-pokemon-btn" className="btn btn-primary btn-lg" onClick={handleNext}>
                      Next Pokémon →
                    </button>
                  )}
                  {guessResult === 'wrong' && (
                    <button id="see-results-btn" className="btn btn-primary btn-lg" onClick={handleGameOver}>
                      See Game Results →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── GAME OVER ── */}
          {gameState === GAME_STATES.GAME_OVER && (
            <div className="game-over-screen animate-scale-in">
              <div className="game-over-card card">
                <div className="game-over-icon">
                  {score === 0 ? '😔' : score < 5 ? '😊' : score < 10 ? '🎉' : '🏆'}
                </div>
                <h2 className="game-over-title">Game Over!</h2>
                <div className="final-score">
                  <span className="final-score-label">Final Score</span>
                  <span className="final-score-value">{score}</span>
                </div>
                {leaderboard[0]?.score === score && score > 0 && (
                  <div className="new-record animate-bounce-in">🏆 New High Score!</div>
                )}
                <p className="game-over-sub">
                  {score === 0 && "Don't give up, Trainer! Try again!"}
                  {score >= 1 && score < 5 && "Not bad! Keep practicing!"}
                  {score >= 5 && score < 10 && "Great job! You know your Pokémon!"}
                  {score >= 10 && "Outstanding! You're a true Pokémon Master!"}
                </p>
                <div className="game-over-actions">
                  <button id="play-again-btn" className="btn btn-primary btn-lg" onClick={() => startGame(playerName)}>🔄 Play Again</button>
                  <button id="game-over-leaderboard-btn" className="btn btn-gold" onClick={showLeaderboard}>🏆 Leaderboard</button>
                  <button id="game-over-home-btn" className="btn btn-secondary" onClick={goHome}>🏠 Home</button>
                </div>
              </div>
            </div>
          )}

          {/* ── LEADERBOARD ── */}
          {gameState === GAME_STATES.LEADERBOARD && (
            <Leaderboard entries={leaderboard} playerName={playerName} onClose={goHome} />
          )}

        </main>
      </div>
    </div>
  );
}
