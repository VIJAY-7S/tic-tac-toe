const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const winLine = document.getElementById('winLine');
const winLineStroke = document.getElementById('winLineStroke');

const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let gameActive = true;
let winningCombo = null;

function handleCellClick(event) {
  const cell = event.target;
  const index = Number(cell.dataset.index);

  if (!gameActive || boardState[index] !== '') {
    return;
  }

  boardState[index] = currentPlayer;
  cell.textContent = currentPlayer;

  const winnerData = getWinnerData();

  if (winnerData) {
    gameActive = false;
    winningCombo = winnerData;
    statusText.textContent = `Player ${currentPlayer} wins!`;
    highlightWinner(winnerData);
    drawWinningLine(winnerData);
    disableBoard();
    return;
  }

  if (boardState.every((cellValue) => cellValue !== '')) {
    gameActive = false;
    statusText.textContent = "It's a draw!";
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusText.textContent = `Player ${currentPlayer}'s turn`;
}

function getWinnerData() {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      return combo;
    }
  }

  return null;
}

function highlightWinner(combo) {
  combo.forEach((index) => {
    cells[index].classList.add('win');
  });
}

function disableBoard() {
  cells.forEach((cell) => {
    cell.disabled = true;
  });
}

function drawWinningLine(combo, animate = true) {
  const [startIndex, , endIndex] = combo;
  const boardRect = winLine.getBoundingClientRect();
  const startRect = cells[startIndex].getBoundingClientRect();
  const endRect = cells[endIndex].getBoundingClientRect();

  const startX = startRect.left - boardRect.left + startRect.width / 2;
  const startY = startRect.top - boardRect.top + startRect.height / 2;
  const endX = endRect.left - boardRect.left + endRect.width / 2;
  const endY = endRect.top - boardRect.top + endRect.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy) || 1;
  const unitX = dx / length;
  const unitY = dy / length;

  // Extend both ends a little so the strike line looks more intentional.
  const extension = Math.min(startRect.width, startRect.height) * 0.18;
  const x1 = startX - unitX * extension;
  const y1 = startY - unitY * extension;
  const x2 = endX + unitX * extension;
  const y2 = endY + unitY * extension;
  const extendedLength = Math.hypot(x2 - x1, y2 - y1);

  winLineStroke.setAttribute('x1', String(x1));
  winLineStroke.setAttribute('y1', String(y1));
  winLineStroke.setAttribute('x2', String(x2));
  winLineStroke.setAttribute('y2', String(y2));
  winLineStroke.style.setProperty('--line-length', `${extendedLength}`);
  winLineStroke.style.strokeDasharray = `${extendedLength}`;
  winLineStroke.style.strokeDashoffset = animate ? `${extendedLength}` : '0';

  if (animate) {
    winLineStroke.classList.remove('animate');
    void winLineStroke.getBoundingClientRect();
    winLineStroke.classList.add('animate');
  } else {
    winLineStroke.classList.remove('animate');
  }

  winLine.classList.add('visible');
}

function clearWinningLine() {
  winLine.classList.remove('visible');
  winLineStroke.classList.remove('animate');
  winLineStroke.setAttribute('x1', '0');
  winLineStroke.setAttribute('y1', '0');
  winLineStroke.setAttribute('x2', '0');
  winLineStroke.setAttribute('y2', '0');
  winLineStroke.style.strokeDasharray = '0';
  winLineStroke.style.strokeDashoffset = '0';
}

function resetGame() {
  boardState = Array(9).fill('');
  currentPlayer = 'X';
  gameActive = true;
  winningCombo = null;

  cells.forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
    cell.classList.remove('win');
  });

  clearWinningLine();
  statusText.textContent = "Player X's turn";
}

cells.forEach((cell) => {
  cell.addEventListener('click', handleCellClick);
});

resetBtn.addEventListener('click', resetGame);

window.addEventListener('resize', () => {
  if (winningCombo) {
    drawWinningLine(winningCombo, false);
  }
});
