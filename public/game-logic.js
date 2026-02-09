// GameState class - Port of GameState.java
class GameState {
    constructor() {
        this.greens = [null, null, null, null, null];
        this.yellows = new Map(); // Map<char, Set<position>>
        this.greys = new Set();
    }

    addGreen(letter, position) {
        letter = letter.toLowerCase();
        
        // Remove from yellows if exists
        if (this.yellows.has(letter)) {
            this.yellows.get(letter).delete(position);
        }
        
        this.greens[position] = letter;
    }

    addYellow(letter, invalidPos) {
        letter = letter.toLowerCase();
        if (!this.yellows.has(letter)) {
            this.yellows.set(letter, new Set());
        }
        this.yellows.get(letter).add(invalidPos);
    }

    addGrey(letter) {
        letter = letter.toLowerCase();
        
        // Don't add if it's already green
        if (this.greens.includes(letter)) {
            return;
        }
        
        // Don't add if it's already yellow
        if (this.yellows.has(letter)) {
            return;
        }
        
        this.greys.add(letter);
    }

    reset() {
        this.greens = [null, null, null, null, null];
        this.yellows.clear();
        this.greys.clear();
    }

    isValid(word) {
        if (word.length !== 5) {
            return false;
        }
        
        word = word.toLowerCase();
        
        // Check greens
        for (let i = 0; i < 5; i++) {
            if (this.greens[i] !== null && this.greens[i] !== word[i]) {
                return false;
            }
        }
        
        // Check yellows
        for (let [letter, invalidPositions] of this.yellows.entries()) {
            // Word must contain the letter
            if (!word.includes(letter)) {
                return false;
            }
            
            // Letter must not be in invalid positions
            for (let pos of invalidPositions) {
                if (word[pos] === letter) {
                    return false;
                }
            }
        }
        
        // Check greys
        for (let letter of this.greys) {
            if (word.includes(letter)) {
                return false;
            }
        }
        
        return true;
    }

    getUpperGreens() {
        return this.greens.map(c => c ? c.toUpperCase() : '\0');
    }

    toString() {
        return `Greens: [${this.greens.join(', ')}]\nYellows: ${JSON.stringify(Array.from(this.yellows))}\nGreys: [${Array.from(this.greys).join(', ')}]`;
    }
}

// WordList class - Port of WordList.java
class WordList {
    constructor() {
        this.allWords = [];
        this.candidates = [];
        this.candidateFreq = null;
    }

    async loadWords() {
        try {
            const response = await fetch('/api/words');
            const data = await response.json();
            this.allWords = data.words;
            this.reset();
        } catch (error) {
            console.error('Failed to load word list:', error);
        }
    }

    reset() {
        this.candidates = [...this.allWords];
        this.candidateFreq = this.calcFreq(this.candidates);
    }

    calcFreq(words) {
        const freq = Array(5).fill(null).map(() => Array(26).fill(0));
        
        for (let word of words) {
            for (let i = 0; i < 5; i++) {
                const charCode = word.charCodeAt(i) - 'a'.charCodeAt(0);
                if (charCode >= 0 && charCode < 26) {
                    freq[i][charCode]++;
                }
            }
        }
        
        return freq;
    }

    scoreWord(word, freq) {
        const seen = new Array(26).fill(false);
        let score = 0;
        
        for (let i = 0; i < 5; i++) {
            const idx = word.charCodeAt(i) - 'a'.charCodeAt(0);
            if (!seen[idx]) {
                seen[idx] = true;
                score += freq[i][idx];
            }
        }
        
        return score;
    }

    filter(gameState) {
        this.candidates = this.candidates.filter(word => gameState.isValid(word));
        this.candidateFreq = this.calcFreq(this.candidates);
    }

    getTopAnswerGuesses(n) {
        return this.candidates
            .map(word => ({ word, score: this.scoreWord(word, this.candidateFreq) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, n)
            .map(item => item.word);
    }

    getCandidates() {
        return this.candidates;
    }
}
