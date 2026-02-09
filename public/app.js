// Constants
const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const NUM_SUGGESTIONS = 5;
const INITIAL_SUGGESTIONS = ['CRANE', 'SLATE', 'TRUCE', 'ADIEU', 'TREAD'];

// Game state
const gameState = new GameState();
const wordList = new WordList();
let currentRow = 0;
let greens = ['\0', '\0', '\0', '\0', '\0'];

// DOM elements
const letterInputs = Array.from({ length: 5 }, (_, i) => document.getElementById(`input-${i}`));
const colorButtons = Array.from({ length: 5 }, (_, i) => document.getElementById(`color-${i}`));
const guessBtn = document.getElementById('guess-btn');
const undoBtn = document.getElementById('undo-btn');
const autofillBtn = document.getElementById('autofill-btn');
const resetBtn = document.getElementById('reset-btn');
const suggestionElements = Array.from({ length: 5 }, (_, i) => document.getElementById(`suggestion-${i}`));
const gameGrid = document.getElementById('game-grid');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalRestart = document.getElementById('modal-restart');
const modalClose = document.getElementById('modal-close');

// Initialize game grid
function initGameGrid() {
    gameGrid.innerHTML = '';
    for (let r = 0; r < MAX_GUESSES; r++) {
        const row = document.createElement('div');
        row.className = 'game-row';
        row.id = `game-row-${r}`;
        
        for (let c = 0; c < WORD_LENGTH; c++) {
            const tile = document.createElement('div');
            tile.className = 'game-tile';
            tile.id = `tile-${r}-${c}`;
            row.appendChild(tile);
        }
        
        gameGrid.appendChild(row);
    }
}

// Initialize input handlers
function initInputHandlers() {
    letterInputs.forEach((input, index) => {
        // Auto-uppercase and filter non-letters
        input.addEventListener('input', (e) => {
            let value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            e.target.value = value.slice(0, 1);
            
            // Auto-focus next input
            if (value.length === 1 && index < 4) {
                letterInputs[index + 1].focus();
            }
        });
        
        // Handle backspace
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace') {
                if (input.value === '' && index > 0) {
                    letterInputs[index - 1].value = '';
                    letterInputs[index - 1].focus();
                }
            }
        });
    });
    
    // Color button handlers
    colorButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            cycleColor(btn, index);
        });
    });
    
    // Control button handlers
    guessBtn.addEventListener('click', handleGuess);
    undoBtn.addEventListener('click', handleUndo);
    autofillBtn.addEventListener('click', handleAutoFill);
    resetBtn.addEventListener('click', handleReset);
    
    // Modal handlers
    modalRestart.addEventListener('click', () => {
        hideModal();
        handleReset();
    });
    modalClose.addEventListener('click', hideModal);
}

// Cycle color button states: white -> grey -> yellow -> green -> white
function cycleColor(btn, index) {
    const states = ['white', 'grey', 'yellow', 'green'];
    const stateLabels = {
        'white': 'SELECT<br>COLOR',
        'grey': 'GREY',
        'yellow': 'YELLOW',
        'green': 'GREEN'
    };
    
    const currentState = btn.getAttribute('data-state');
    const currentIndex = states.indexOf(currentState);
    const nextIndex = (currentIndex + 1) % states.length;
    const nextState = states[nextIndex];
    
    btn.setAttribute('data-state', nextState);
    btn.innerHTML = stateLabels[nextState];
    
    // Update input background
    const input = letterInputs[index];
    input.className = 'letter-input';
    if (nextState !== 'white') {
        input.classList.add(nextState);
    }
}

// Read current guess input
function readGuessInput() {
    return letterInputs.map(input => input.value.toUpperCase()).join('');
}

// Read current color states
function readColorStates() {
    return colorButtons.map(btn => btn.getAttribute('data-state'));
}

// Update game state grid
function updateGameGrid(word, colors, row) {
    if (row < 0 || row >= MAX_GUESSES) return;
    
    for (let c = 0; c < WORD_LENGTH; c++) {
        const tile = document.getElementById(`tile-${row}-${c}`);
        
        if (word === '') {
            // Clear tile
            tile.textContent = '';
            tile.className = 'game-tile';
        } else {
            // Set tile
            tile.textContent = word[c];
            tile.className = 'game-tile filled';
            if (colors[c] !== 'white') {
                tile.classList.add(colors[c]);
            }
        }
    }
}

// Update suggestion labels
function updateSuggestions(suggestions) {
    suggestions = suggestions || INITIAL_SUGGESTIONS;
    
    for (let i = 0; i < NUM_SUGGESTIONS; i++) {
        if (i < suggestions.length) {
            suggestionElements[i].textContent = `${i + 1}) ${suggestions[i].toUpperCase()}`;
        } else {
            suggestionElements[i].textContent = `${i + 1}) -`;
        }
    }
}

// Reset input fields
function resetInputFields() {
    letterInputs.forEach(input => {
        input.value = '';
        input.className = 'letter-input';
    });
    
    colorButtons.forEach(btn => {
        btn.setAttribute('data-state', 'white');
        btn.innerHTML = 'SELECT<br>COLOR';
    });
    
    letterInputs[0].focus();
}

// Process current game state
function processCurrentState() {
    gameState.reset();
    wordList.reset();
    
    console.log('Processing current state...');
    
    // Iterate through all completed rows
    for (let r = 0; r < currentRow; r++) {
        const word = [];
        const colors = [];
        
        for (let c = 0; c < WORD_LENGTH; c++) {
            const tile = document.getElementById(`tile-${r}-${c}`);
            const letter = tile.textContent;
            word.push(letter);
            
            if (tile.classList.contains('green')) {
                colors.push('green');
            } else if (tile.classList.contains('yellow')) {
                colors.push('yellow');
            } else if (tile.classList.contains('grey')) {
                colors.push('grey');
            } else {
                colors.push('white');
            }
        }
        
        // Add greens and yellows first
        for (let c = 0; c < WORD_LENGTH; c++) {
            if (colors[c] === 'green') {
                gameState.addGreen(word[c], c);
            } else if (colors[c] === 'yellow') {
                gameState.addYellow(word[c], c);
            }
        }
        
        // Then add greys
        for (let c = 0; c < WORD_LENGTH; c++) {
            if (colors[c] === 'grey') {
                gameState.addGrey(word[c]);
            }
        }
    }
    
    // Filter candidates
    wordList.filter(gameState);
    
    console.log('Remaining candidates:', wordList.getCandidates().length);
    console.log(gameState.toString());
    
    greens = gameState.getUpperGreens();
    
    // Update suggestions
    const suggestions = currentRow === 0 ? INITIAL_SUGGESTIONS : wordList.getTopAnswerGuesses(NUM_SUGGESTIONS);
    updateSuggestions(suggestions);
    
    resetInputFields();
}

// Handle guess button
function handleGuess() {
    const word = readGuessInput();
    
    // Validate input
    if (word.length !== WORD_LENGTH) {
        alert('Please enter a complete 5-letter word!');
        return;
    }
    
    const colors = readColorStates();
    
    // Check if at least one color is selected
    const hasColors = colors.some(c => c !== 'white');
    if (!hasColors) {
        alert('Please select at least one color feedback!');
        return;
    }
    
    if (currentRow >= MAX_GUESSES) {
        alert('Maximum guesses reached!');
        return;
    }
    
    // Update game grid
    updateGameGrid(word, colors, currentRow);
    currentRow++;
    
    // Process state and update suggestions
    processCurrentState();
    
    // Check for completion
    checkCompletion();
}

// Handle undo button
function handleUndo() {
    if (currentRow === 0) {
        alert('No guesses to undo!');
        return;
    }
    
    // Check if currently mid-guess
    if (isMidGuess()) {
        const confirm = window.confirm('You have unsaved input. Continue with undo?');
        if (!confirm) return;
    }
    
    currentRow--;
    updateGameGrid('', [], currentRow);
    processCurrentState();
}

// Handle auto-fill button
function handleAutoFill() {
    const topSuggestion = suggestionElements[0].textContent.substring(3); // Remove "1) "
    
    console.log('Auto-filling:', topSuggestion);
    console.log('Greens:', greens);
    
    for (let i = 0; i < WORD_LENGTH; i++) {
        letterInputs[i].value = topSuggestion[i];
        
        // Auto-set green if it matches known green
        if (topSuggestion[i] === greens[i]) {
            colorButtons[i].setAttribute('data-state', 'green');
            colorButtons[i].innerHTML = 'GREEN';
            letterInputs[i].className = 'letter-input green';
        }
    }
}

// Handle reset button
function handleReset() {
    if (currentRow > 0) {
        const confirm = window.confirm('Are you sure you want to reset the game?');
        if (!confirm) return;
    }
    
    currentRow = 0;
    greens = ['\0', '\0', '\0', '\0', '\0'];
    gameState.reset();
    wordList.reset();
    
    // Clear game grid
    for (let r = 0; r < MAX_GUESSES; r++) {
        updateGameGrid('', [], r);
    }
    
    // Reset suggestions
    updateSuggestions(INITIAL_SUGGESTIONS);
    resetInputFields();
    
    console.log('Game reset');
}

// Check if user is mid-guess
function isMidGuess() {
    return letterInputs.some(input => input.value !== '');
}

// Check for game completion
function checkCompletion() {
    const candidateCount = wordList.getCandidates().length;
    
    if (candidateCount === 0) {
        showModal('Game Failed!', 'No valid words remaining. Please check your input for mistakes.');
        return true;
    }
    
    if (candidateCount === 1) {
        // Check if last row is all green
        let allGreen = true;
        for (let c = 0; c < WORD_LENGTH; c++) {
            const tile = document.getElementById(`tile-${currentRow - 1}-${c}`);
            if (!tile.classList.contains('green')) {
                allGreen = false;
                break;
            }
        }
        
        if (allGreen) {
            showModal('SUCCESS!', `Congratulations! You found the word in ${currentRow} guess${currentRow > 1 ? 'es' : ''}!`);
            return true;
        }
    }
    
    return false;
}

// Show modal
function showModal(title, message) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modal.classList.add('active');
}

// Hide modal
function hideModal() {
    modal.classList.remove('active');
}

// Initialize app
async function init() {
    console.log('Initializing Wordle Solver...');
    
    initGameGrid();
    initInputHandlers();
    
    await wordList.loadWords();
    console.log('Loaded', wordList.allWords.length, 'words');
    
    updateSuggestions(INITIAL_SUGGESTIONS);
    letterInputs[0].focus();
    
    console.log('Ready!');
}

// Start the app
init();
