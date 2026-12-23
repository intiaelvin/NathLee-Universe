
document.addEventListener("DOMContentLoaded", function () {
    const board = document.getElementById("gameBoard");
    const wordList = document.getElementById("wordList");
    const scoreDisplay = document.getElementById("score");
    const levelDisplay = document.getElementById("level");
    const timerDisplay = document.getElementById("timer");
    const message = document.getElementById("message");
    const hintButton = document.getElementById("hintButton");
    const restartButton = document.getElementById("restartButton");
    const buttonsContainer = document.querySelector(".game-buttons");

    const timeoutReaction = document.createElement("div");

    timeoutReaction.id = "timeoutReaction";
    timeoutReaction.className = "timeout-reaction";
    timeoutReaction.hidden = true;

    timeoutReaction.innerHTML = `
        <img src="nathan2.jpg.jpg" alt="Nathan reaction">
        <div class="reaction-bubble">
            ARAY KO PO! 😭
        </div>
        <p>Oops! Time ran out. Can you try again?</p>
        <button id="retryButton" type="button">
            Try Again 💗
        </button>
    `;

    message.insertAdjacentElement("afterend", timeoutReaction);

    const retryButton = document.getElementById("retryButton");

    const levels = [
        {
            size: 8,
            time: 150,
            hints: 3,
            words: ["NATHAN", "GEHLEE", "NATHLEE", "BLOOM", "GARDEN"]
        },
        {
            size: 8,
            time: 150,
            hints: 3,
            words: ["MEMORY", "FOREVER", "FLOWERS", "SMILING", "HEARTS"]
        },
        {
            size: 8,
            time: 150,
            hints: 3,
            words: ["GARCIA", "DANGCA", "SUPPORT", "RAINBOW", "UNIS"]
        },
        {
            size: 10,
            time: 180,
            hints: 3,
            words: ["BROTHER", "PINOY", "PICTURES", "FANCLUB", "HAPPINESS"]
        },
        {
            size: 10,
            time: 180,
            hints: 3,
            words: ["MEMORIES", "BUTTERFLY", "SUNSHINE", "FRIENDSHIP", "BLOSSOMS"]
        },
        {
            size: 10,
            time: 180,
            hints: 3,
            words: ["APPRECIATE", "UNIVERSE", "TOGETHER", "DREAMLAND", "CELEBRATE"]
        },
        {
            size: 12,
            time: 210,
            hints: 2,
            words: ["BUNNY", "PRINCESS", "GENGSTA", "ADVENTURE", "HEARTFELT"]
        },
        {
            size: 12,
            time: 210,
            hints: 2,
            words: ["DETERMINATION", "CELEBRATION", "MEMORABLE", "APPRECIATION", "HIGHLIGHTS"]
        },
        {
            size: 12,
            time: 210,
            hints: 2,
            words: ["UNFORGETTABLE", "INSPIRATION", "HAPPINESS", "DISCOVERY", "CHALLENGE"]
        },
        {
            size: 14,
            time: 240,
            hints: 2,
            words: ["APPRECIATION", "UNFORGETTABLE", "DETERMINATION", "CELEBRATION", "INSPIRATION"]
        }
    ];

    let level = 1;
    let score = 0;
    let timeLeft = 150;
    let hintsRemaining = 3;
    let timer = null;
    let letters = [];
    let placements = [];
    let foundWords = [];
    let selected = [];
    let isDragging = false;
    let startCell = null;
    let gameActive = true;

    function getCurrentLevel() {
        return levels[level - 1];
    }

    function randomLetter() {
        return String.fromCharCode(
            65 + Math.floor(Math.random() * 26)
        );
    }

    function getDirections() {
        return [
            [0, 1],
            [1, 0],
            [1, 1],
            [0, -1],
            [-1, 0],
            [-1, -1],
            [1, -1],
            [-1, 1]
        ];
    }

    function createBoard() {
        const current = getCurrentLevel();
        const size = current.size;

        letters = Array.from(
            { length: size },
            () => Array(size).fill(null)
        );

        placements = [];
        foundWords = [];
        selected = [];

        current.words.forEach(function (word) {
            let placed = false;

            for (let attempt = 0; attempt < 1500 && !placed; attempt++) {
                const directions = getDirections();

                const direction =
                    directions[Math.floor(Math.random() * directions.length)];

                const startRow = Math.floor(Math.random() * size);
                const startCol = Math.floor(Math.random() * size);

                const endRow =
                    startRow + direction[0] * (word.length - 1);

                const endCol =
                    startCol + direction[1] * (word.length - 1);

                if (
                    endRow < 0 ||
                    endRow >= size ||
                    endCol < 0 ||
                    endCol >= size
                ) {
                    continue;
                }

                const cells = [];

                for (let i = 0; i < word.length; i++) {
                    const row = startRow + direction[0] * i;
                    const col = startCol + direction[1] * i;

                    cells.push({ row, col });
                }

                const canPlace = cells.every(function (cell, index) {
                    return (
                        letters[cell.row][cell.col] === null ||
                        letters[cell.row][cell.col] === word[index]
                    );
                });

                if (canPlace) {
                    cells.forEach(function (cell, index) {
                        letters[cell.row][cell.col] = word[index];
                    });

                    placements.push({
                        word: word,
                        cells: cells
                    });

                    placed = true;
                }
            }
        });

        letters = letters.map(function (row) {
            return row.map(function (letter) {
                return letter === null ? randomLetter() : letter;
            });
        });

        renderBoard();
        renderWords();
    }

    function renderBoard() {
        board.innerHTML = "";

        const size = getCurrentLevel().size;

        board.style.display = "grid";
        board.style.gridTemplateColumns =
            `repeat(${size}, minmax(0, 1fr))`;
        board.style.touchAction = "none";

        letters.forEach(function (row, rowIndex) {
            row.forEach(function (letter, colIndex) {
                const cell = document.createElement("button");

                cell.type = "button";
                cell.className = "letter";
                cell.textContent = letter;
                cell.dataset.row = rowIndex;
                cell.dataset.col = colIndex;

                cell.setAttribute(
                    "aria-label",
                    `${letter}, row ${rowIndex + 1}, column ${colIndex + 1}`
                );

                board.appendChild(cell);
            });
        });
    }

    function renderWords() {
        wordList.innerHTML = "";

        getCurrentLevel().words.forEach(function (word) {
            const item = document.createElement("span");

            item.className = "word-item";
            item.textContent = word;

            if (foundWords.includes(word)) {
                item.classList.add("found");
            }

            wordList.appendChild(item);
        });
    }

    function getCell(row, col) {
        return board.querySelector(
            `[data-row="${row}"][data-col="${col}"]`
        );
    }

    function clearSelection() {
        selected.forEach(function (cell) {
            cell.element.classList.remove("selected");
        });

        selected = [];
    }

    function getLine(start, end) {
        const rowDifference = end.row - start.row;
        const colDifference = end.col - start.col;

        if (
            rowDifference !== 0 &&
            colDifference !== 0 &&
            Math.abs(rowDifference) !== Math.abs(colDifference)
        ) {
            return [];
        }

        const rowStep = Math.sign(rowDifference);
        const colStep = Math.sign(colDifference);

        const distance = Math.max(
            Math.abs(rowDifference),
            Math.abs(colDifference)
        );

        const result = [];

        for (let i = 0; i <= distance; i++) {
            const row = start.row + rowStep * i;
            const col = start.col + colStep * i;

            const element = getCell(row, col);

            if (!element) {
                return [];
            }

            result.push({
                row,
                col,
                element
            });
        }

        return result;
    }

    function selectLine(endRow, endCol) {
        clearSelection();

        const line = getLine(
            startCell,
            {
                row: endRow,
                col: endCol
            }
        );

        if (!line.length) {
            return;
        }

        selected = line;

        selected.forEach(function (cell) {
            cell.element.classList.add("selected");
        });
    }

    function checkWord() {
        const word = selected.map(function (cell) {
            return letters[cell.row][cell.col];
        }).join("");

        const reversed = word.split("").reverse().join("");

        const match = placements.find(function (placement) {
            return (
                !foundWords.includes(placement.word) &&
                (
                    placement.word === word ||
                    placement.word === reversed
                )
            );
        });

        if (match) {
            foundWords.push(match.word);

            score += 100;
            scoreDisplay.textContent = score;

            selected.forEach(function (cell) {
                cell.element.classList.remove("selected");
                cell.element.classList.add("found-letter");
            });

            message.textContent =
                `Great job! You found ${match.word}! 💗`;

            renderWords();
            selected = [];

            if (foundWords.length === placements.length) {
                finishLevel();
            }
        } else {
            clearSelection();
            message.textContent = "Not quite! Try another direction. 🌸";
        }
    }

    function updateHintButton() {
        hintButton.textContent = `Hint (${hintsRemaining})`;
        hintButton.disabled = hintsRemaining <= 0 || !gameActive;
    }

    function finishLevel() {
        gameActive = false;
        clearInterval(timer);
        updateHintButton();

        score += timeLeft * 5;
        scoreDisplay.textContent = score;

        if (level === levels.length) {
            message.textContent =
                "Incredible! You conquered all 10 NathLee Word Quest levels! 🏆";

            return;
        }

        message.textContent =
            `Amazing! Level ${level} completed! Time bonus: ${timeLeft * 5} points! 🎉`;

        if (document.querySelector(".next-level-button")) {
            return;
        }

        const nextButton = document.createElement("button");

        nextButton.type = "button";
        nextButton.textContent = "Next Level →";
        nextButton.className = "next-level-button";

        nextButton.addEventListener("click", function () {
            level++;
            startGame();
        });

        buttonsContainer.appendChild(nextButton);
    }

    function startTimer() {
        clearInterval(timer);

        timer = setInterval(function () {
            if (!gameActive) {
                return;
            }

            timeLeft--;

            timerDisplay.textContent = timeLeft;

            if (timeLeft <= 0) {
                gameActive = false;
                clearInterval(timer);

                message.textContent =
                    "Time's up! Nathan has something to say! 😭";

                timeoutReaction.hidden = false;

                updateHintButton();
            }
        }, 1000);
    }

    function startGame() {
        clearInterval(timer);

        const current = getCurrentLevel();

        timeLeft = current.time;
        hintsRemaining = current.hints;

        timerDisplay.textContent = timeLeft;
        scoreDisplay.textContent = score;
        levelDisplay.textContent = level;

        message.textContent = "Find all the hidden words! 💗";

        timeoutReaction.hidden = true;

        foundWords = [];
        selected = [];
        isDragging = false;
        startCell = null;
        gameActive = true;

        const nextButton = document.querySelector(".next-level-button");

        if (nextButton) {
            nextButton.remove();
        }

        updateHintButton();
        createBoard();
        startTimer();
    }

    function stopDragging() {
        if (!isDragging) {
            return;
        }

        isDragging = false;

        if (gameActive && selected.length > 1) {
            checkWord();
        } else {
            clearSelection();
        }

        startCell = null;
    }

    board.addEventListener("pointerdown", function (event) {
        const cell = event.target.closest(".letter");

        if (!cell || !gameActive) {
            return;
        }

        event.preventDefault();

        isDragging = true;

        startCell = {
            row: Number(cell.dataset.row),
            col: Number(cell.dataset.col)
        };

        selectLine(startCell.row, startCell.col);
    });

    board.addEventListener("pointermove", function (event) {
        if (!isDragging || !gameActive) {
            return;
        }

        const element = document.elementFromPoint(
            event.clientX,
            event.clientY
        );

        const cell = element?.closest(".letter");

        if (!cell || !board.contains(cell)) {
            return;
        }

        selectLine(
            Number(cell.dataset.row),
            Number(cell.dataset.col)
        );
    });

    document.addEventListener("pointerup", stopDragging);
    document.addEventListener("pointercancel", stopDragging);

    hintButton.addEventListener("click", function () {
        if (!gameActive || hintsRemaining <= 0) {
            return;
        }

        const remaining = placements.filter(function (placement) {
            return !foundWords.includes(placement.word);
        });

        if (!remaining.length) {
            return;
        }

        const hint = remaining[
            Math.floor(Math.random() * remaining.length)
        ];

        const first = hint.cells[0];
        const last = hint.cells[hint.cells.length - 1];

        const rowDirection = last.row - first.row;
        const colDirection = last.col - first.col;

        let direction = "";

        if (rowDirection === 0 && colDirection > 0) {
            direction = "right";
        } else if (rowDirection === 0 && colDirection < 0) {
            direction = "left";
        } else if (rowDirection > 0 && colDirection === 0) {
            direction = "down";
        } else if (rowDirection < 0 && colDirection === 0) {
            direction = "up";
        } else if (rowDirection > 0 && colDirection > 0) {
            direction = "diagonally down-right";
        } else if (rowDirection > 0 && colDirection < 0) {
            direction = "diagonally down-left";
        } else if (rowDirection < 0 && colDirection > 0) {
            direction = "diagonally up-right";
        } else {
            direction = "diagonally up-left";
        }

        hintsRemaining--;

        score = Math.max(0, score - 50);
        scoreDisplay.textContent = score;

        message.textContent =
            `💡 Hint: A hidden word starts at Row ${first.row + 1}, Column ${first.col + 1}, going ${direction}!`;

        updateHintButton();
    });

    restartButton.addEventListener("click", function () {
        startGame();
    });

    retryButton.addEventListener("click", function () {
        startGame();
    });

    startGame();
});
