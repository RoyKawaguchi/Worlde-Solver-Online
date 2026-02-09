# Wordle Solver Web Application

A web-based Wordle solver tool ported from Java Swing to HTML/CSS/JavaScript.

## Features

- **Smart word suggestions** based on letter frequency analysis
- **Three-panel layout**: Suggestions | Input Controls | Game State
- **Color-coded feedback** (Green, Yellow, Grey)
- **Auto-fill** from top suggestion
- **Undo** previous guesses
- **Real-time filtering** of possible words
- **Game completion detection**

## Project Structure

```
wordle-solver/
├── server.js              # Node.js HTTP server
├── package.json           # Package configuration
├── README.md             # This file
├── data/
│   └── answers.txt       # Word list (2,309 words)
└── public/
    ├── index.html        # Main UI
    ├── style.css         # Styling
    ├── app.js           # Frontend logic
    └── game-logic.js    # GameState + WordList classes
```

## How to Run

### Local Development

1. **Navigate to the project directory:**
   ```bash
   cd wordle-solver
   ```

2. **Start the server:**
   ```bash
   npm start
   ```
   Or directly:
   ```bash
   node server.js
   ```

3. **Open your browser:**
   ```
   http://localhost:3000
   ```

### Deploy to Render (Free!)

See **[DEPLOY_RENDER.md](DEPLOY_RENDER.md)** for complete deployment instructions.

**Quick steps:**
1. Push code to GitHub
2. Create new Web Service on Render
3. Connect your GitHub repo
4. Deploy!

Your app will be live at: `https://your-app-name.onrender.com`

## How to Use

1. **Enter your guess** in the 5 letter input fields
2. **Select color feedback** for each letter:
   - Click the button below each letter to cycle: White → Grey → Yellow → Green
   - **Green**: Letter is correct and in the right position
   - **Yellow**: Letter is in the word but wrong position
   - **Grey**: Letter is not in the word
3. **Click GUESS** to submit
4. **View top suggestions** in the left panel
5. Use **AUTO FILL** to quickly enter the top suggestion
6. Use **UNDO WORD** to remove the last guess
7. Use **RESET GAME** to start over

## Tips

- The solver starts with 5 optimal opening words (CRANE, SLATE, etc.)
- After each guess, suggestions update based on remaining possibilities
- Green letters in the auto-fill are automatically marked green
- The game detects when you've won or if no valid words remain

## Technical Details

### Port from Java

This is a direct port from a Java Swing application:

- `GameState.java` → `GameState` class in `game-logic.js`
- `WordList.java` → `WordList` class in `game-logic.js`
- `Solver.java` (GUI) → `app.js` + `index.html` + `style.css`

### Key Algorithms

1. **Letter Frequency Analysis**: Calculates frequency of each letter at each position
2. **Word Scoring**: Ranks words based on unique letter frequencies
3. **Constraint Filtering**: Filters word list based on green/yellow/grey constraints

### Color Scheme

- Green: `#6AAA64`
- Yellow: `#C9B458`
- Grey: `#787C7E`

## Requirements

- Node.js (v12 or higher)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## License

MIT
