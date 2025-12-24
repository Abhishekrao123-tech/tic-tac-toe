document.addEventListener("DOMContentLoaded", () => {
  const cells = document.querySelectorAll(".cell");
  const statusText = document.getElementById("status");
  const restartBtn = document.getElementById("restart");
  const vsComputerBtn = document.getElementById("vsComputer");

  let board = ["", "", "", "", "", "", "", "", ""];
  let currentPlayer = "X";
  let running = true;
  let vsComputer = false;

  const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  function startGame() {
    cells.forEach((cell) => {
      // ensure no duplicate listeners by removing first (defensive)
      cell.removeEventListener("click", cellClicked);
      cell.addEventListener("click", cellClicked);
    });

    statusText.textContent = `Player ${currentPlayer}'s turn`;
    running = true;
  }

  function cellClicked(e) {
    // prevent human from clicking when it's computer's turn (if vsComputer)
    if (vsComputer && currentPlayer === "O") return;

    const indexStr = this.getAttribute("data-index");
    const index = Number(indexStr);

    if (isNaN(index)) return; // defensive guard
    if (board[index] !== "" || !running) return;

    updateCell(this, index);
    checkWinner();

    // If vsComputer and it's O's turn after change, let computer move
    if (vsComputer && running && currentPlayer === "O") {
      statusText.textContent = "Computer is thinking...";
      setTimeout(computerMove, 400);
    }
  }

  function updateCell(cell, index) {
    board[index] = currentPlayer;
    if (cell) cell.textContent = currentPlayer;
  }

  function changePlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }

  function checkWinner() {
    let won = false;
    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        won = true;
        break;
      }
    }

    if (won) {
      statusText.textContent = `${currentPlayer} Wins!`;
      running = false;
      return;
    }

    if (!board.includes("")) {
      statusText.textContent = "Draw!";
      running = false;
      return;
    }

    // no win & not draw -> switch player
    changePlayer();
  }

  function computerMove() {
    if (!running) return;

    const emptyCells = board
      .map((v, i) => (v === "" ? i : null))
      .filter((v) => v !== null);

    if (emptyCells.length === 0) return;

    const randomIndex =
      emptyCells[Math.floor(Math.random() * emptyCells.length)];

    // use template literal; guard if element not found
    const cell = document.querySelector(`.cell[data-index='${randomIndex}']`);
    if (!cell) {
      // fallback: just update board without DOM (shouldn't normally happen)
      board[randomIndex] = currentPlayer;
    } else {
      updateCell(cell, randomIndex);
    }

    checkWinner();

    // after computer move, if game still running and it's human's turn, update status
    if (running && currentPlayer === "X") {
      statusText.textContent = `Player ${currentPlayer}'s turn`;
    }
  }

  function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    running = true;
    cells.forEach((cell) => (cell.textContent = ""));
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }

  restartBtn.addEventListener("click", () => {
    resetGame();
  });

  vsComputerBtn.addEventListener("click", () => {
    vsComputer = !vsComputer;
    vsComputerBtn.textContent = vsComputer
      ? "Playing vs Computer"
      : "Play vs Computer";
    // reset on toggle
    resetGame();
  });

  startGame();
});
