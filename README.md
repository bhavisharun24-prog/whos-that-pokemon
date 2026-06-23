# ⚡ Who's That Pokémon? Trivia Web App

A modern, highly-polished web game based on the iconic "Who's That Pokémon?" trivia segment. Test your Pokémon knowledge by identifying silhouettes against a countdown timer, with support for advanced filtering, autocompletion, and local high scores!

---

##  Key Features

- ** Interactive Trivia Mode**: Custom-made Pokémon cards showing dark silhouettes that reveal the Pokémon's name, type badges, generation, and official artwork upon correct guesses or time-up.
- ** Intelligent Autocomplete**: Real-time autocomplete suggestions as you type to prevent spelling mistakes, covering all **1025** Pokémon across all generations.
- ** Advanced Filtering Options**:
  - **Random Mode**: Play with the entire National Pokédex.
  - **Generation Filter**: Challenge yourself with specific generations (Gen I through Gen IX).
  - **Type Filter**: Filter dynamically by your favorite Pokémon type (e.g., Fire, Dragon, Ghost).
- **⏱ Active Timer Challenge**: A 12-second round timer that ticks down dynamically with a smooth, pulsing UI progress bar.
- ** Pipelined Prefetching & Pre-loading**: Uses asynchronous pre-fetching for the next 3 rounds and pre-loads official artworks in the background so that game screens load instantly without visual lag or image popping.
- ** Trainer Leaderboard**: Local storage-based leaderboard tracking your top 10 trainers and scores, complete with name entry.
- ** Vibrant & Modern UI**: Sleek glassmorphic components, responsive grid layouts, and immersive background animations inspired by Pokédex interfaces.

---

##  Technology Stack

- **Framework**: [React](https://reactjs.org/) (Single Page Application)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS (Custom properties, keyframe animations, glassmorphism, mobile-responsive grids)
- **API**: [PokéAPI](https://pokeapi.co/) (Dynamically fetches Pokémon data, genera descriptions, type pools, and images)
- **Testing/Utility**: [Puppeteer](https://pptr.dev/) (For end-to-end browser integration tests)

---

## 📂 Project Structure

```text
whos-that-pokemon/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── CategorySelector.jsx   # Select Game Mode & Filter by Gen/Type
│   │   ├── CategorySelector.css
│   │   ├── GuessInput.jsx         # Autocomplete text input for guessing
│   │   ├── GuessInput.css
│   │   ├── Leaderboard.jsx        # Top 10 high scores list
│   │   ├── Leaderboard.css
│   │   ├── NameEntry.jsx          # Trainer registration screen
│   │   ├── NameEntry.css
│   │   ├── PokemonCard.jsx        # Renders the card, silhouette, and reveal details
│   │   ├── PokemonCard.css
│   │   ├── Timer.jsx              # Countdown timer visual progress bar
│   │   └── Timer.css
│   ├── api.js              # Fetching, preloading, prefetching, and score-saving
│   ├── App.jsx             # Main game logic, state machine, and transitions
│   ├── App.css             # Main stylesheet & layout structure
│   ├── index.css           # Global theme variables, animations, and typography
│   └── main.jsx            # React app mount entry point
├── package.json            # Scripts and dependencies configuration
├── vite.config.js          # Vite React compiler configuration
└── README.md               # Project documentation (this file)
```

---

##  Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18.x or later recommended).

### Installation

1. Clone or download the repository to your local machine.
2. In the project directory, install the required dependencies:
   ```bash
   npm install
   ```

### Running Locally

To start the Vite local development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) (or the URL shown in your terminal) in your browser.

### Building for Production

To create an optimized production build:
```bash
npm run build
```
To locally preview the production build:
```bash
npm run preview
```

---

## 📝 Game Mechanics & Design Notes

- **Spelling-Friendly Matcher**: The game checks guesses by normalizing spaces, hyphens, and letter cases (e.g., both "Mr. Mime" and "mr-mime" or "Mr Mime" match successfully).
- **Art Pre-loading**: In game-playing states, we wait for the target Pokémon artwork to preload in the browser cache *before* displaying it. This prevents the user from seeing partial image rendering or gray squares.
- **Mobile optimization**: All elements are designed using flexbox and grid layouts, dynamically shifting elements on smaller screen heights and widths.