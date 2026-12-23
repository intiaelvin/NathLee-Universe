
const pictures = [
    "gehlee1.jpg",
    "gehlee2.jpg",
    "gehlee3.jpg",
    "gehlee4.jpg",
    "gehlee5.jpg",
    "nathan1.jpg",
    "nathan2.jpg",
    "nathan3.jpg",
    "nathan4.jpg",
    "nathan5.jpg"
];

const levels = {
    easy: 4,
    medium: 6,
    hard: 8,
    expert: 10
};

const board = document.getElementById("game-board");
const difficulty = document.getElementById("difficulty");
const timerDisplay = document.getElementById("timer");
const movesDisplay = document.getElementById("moves");
const matchedDisplay = document.getElementById("matched");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("game-message");
const restartButton = document.getElementById("restart-button");
const winScreen = document.getElementById("win-screen");
const playAgainButton = document.getElementById("play-again-button");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let score = 0;
let seconds = 0;
let timerInterval = null;
let timerStarted = false;
let totalPairs = 4;

function shuffle(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[randomIndex]] = [
            shuffled[randomIndex],
            shuffled[i]
        ];
    }

    return shuffled;
}

function formatTime(time) {
    const minutes = Math.floor(time / 60);
    const remainingSeconds = time % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function startTimer() {
    if (timerStarted) return;

    timerStarted = true;

    timerInterval = setInterval(() => {
        seconds++;
        timerDisplay.textContent = formatTime(seconds);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function updateStats() {
    timerDisplay.textContent = formatTime(seconds);
    movesDisplay.textContent = moves;
    matchedDisplay.textContent = `${matchedPairs} / ${totalPairs}`;
    scoreDisplay.textContent = score;
}

function createCard(filename, index) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "memory-card";
    card.dataset.image = filename;
    card.setAttribute("aria-label", "Hidden picture");

    card.innerHTML = `
        <span class="card-inner">
            <span class="card-face card-back">♡</span>
            <span class="card-face card-front">
                <img src="matching-cards/${filename}" alt="NathLee memory picture" draggable="false">
            </span>
        </span>
    `;

    card.addEventListener("click", () => flipCard(card));

    return card;
}

function createBoard() {
    board.innerHTML = "";

    const selectedPictures = pictures.slice(0, totalPairs);
    const cardPictures = shuffle([...selectedPictures, ...selectedPictures]);

    cardPictures.forEach((filename, index) => {
        const card = createCard(filename, index);
        board.appendChild(card);
    });

    board.className = "game-board";

    if (totalPairs === 6) {
        board.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
    } else if (totalPairs === 8) {
        board.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
    } else if (totalPairs === 10) {
        board.style.gridTemplateColumns = "repeat(5, minmax(0, 1fr))";
    } else {
        board.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
    }
}

function flipCard(card) {
    if (lockBoard) return;
    if (card === firstCard) return;
    if (card.classList.contains("is-flipped")) return;
    if (card.classList.contains("is-matched")) return;

    startTimer();

    card.classList.add("is-flipped");

    if (!firstCard) {
        firstCard = card;
        message.textContent = "Choose one more picture! 💗";
        return;
    }

    secondCard = card;
    moves++;

    updateStats();
    checkMatch();
}

function checkMatch() {
    const isMatch = firstCard.dataset.image === secondCard.dataset.image;

    if (isMatch) {
        firstCard.classList.add("is-matched");
        secondCard.classList.add("is-matched");

        matchedPairs++;
        score += 100;

        message.textContent = "It's a match! Great job! 💚";

        updateStats();
        resetTurn();

        if (matchedPairs === totalPairs) {
            finishGame();
        }
    } else {
        lockBoard = true;
        message.textContent = "Not a match! Try again. 💗";

        setTimeout(() => {
            firstCard.classList.remove("is-flipped");
            secondCard.classList.remove("is-flipped");

            resetTurn();
        }, 900);
    }
}

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function finishGame() {
    stopTimer();

    const timeBonus = Math.max(0, 500 - seconds * 5);
    score += timeBonus;

    updateStats();

    document.getElementById("final-time").textContent = formatTime(seconds);
    document.getElementById("final-moves").textContent = moves;
    document.getElementById("final-score").textContent = score;

    message.textContent = "You found every matching picture! 💗";

    setTimeout(() => {
        winScreen.classList.remove("hidden");
    }, 500);
}

function restartGame() {
    stopTimer();

    firstCard = null;
    secondCard = null;
    lockBoard = false;

    moves = 0;
    matchedPairs = 0;
    score = 0;
    seconds = 0;
    timerStarted = false;

    totalPairs = levels[difficulty.value];

    winScreen.classList.add("hidden");

    message.textContent = "Find two matching pictures to begin! 💗";

    updateStats();
    createBoard();
}

difficulty.addEventListener("change", restartGame);
restartButton.addEventListener("click", restartGame);
playAgainButton.addEventListener("click", restartGame);

restartGame();
