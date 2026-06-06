const colors = [
  { name: "Red", value: "#d43f3a", start: 1 },
  { name: "Green", value: "#1f9d55", start: 14 },
  { name: "Yellow", value: "#f0b429", start: 27 },
  { name: "Blue", value: "#2f80ed", start: 40 }
];

const ludoPath = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 9], [6, 10], [6, 11], [6, 12],
  [6, 13], [6, 14], [7, 14], [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [9, 8],
  [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7], [14, 6], [13, 6], [12, 6], [11, 6],
  [10, 6], [9, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0], [7, 0], [6, 0]
];

const snakes = { 98: 78, 95: 56, 88: 24, 62: 18, 48: 26, 36: 6 };
const ladders = { 3: 22, 8: 30, 20: 41, 28: 84, 50: 67, 71: 92 };

let state = {
  started: false,
  mode: "ludo",
  players: [],
  turn: 0,
  dice: "-",
  bank: 0,
  bonusCollected: false
};

const els = {
  bankCoins: document.querySelector("#bankCoins"),
  playerCount: document.querySelector("#playerCount"),
  joinBonusButton: document.querySelector("#joinBonusButton"),
  startButton: document.querySelector("#startButton"),
  rollButton: document.querySelector("#rollButton"),
  diceFace: document.querySelector("#diceFace"),
  turnLabel: document.querySelector("#turnLabel"),
  message: document.querySelector("#message"),
  players: document.querySelector("#players"),
  ludoBoard: document.querySelector("#ludoBoard"),
  ladderBoard: document.querySelector("#ladderBoard"),
  ludoMode: document.querySelector("#ludoMode"),
  ladderMode: document.querySelector("#ladderMode"),
  resetButton: document.querySelector("#resetButton")
};

function makePlayers(count) {
  return colors.slice(0, count).map((color) => ({
    ...color,
    coins: state.bonusCollected ? 100 : 0,
    ludo: -1,
    ladder: 1,
    wonLudo: false,
    wonLadder: false
  }));
}

function buildLudoBoard() {
  els.ludoBoard.innerHTML = "";
  const pathLookup = new Map(ludoPath.map(([r, c], i) => [`${r}-${c}`, i]));
  for (let r = 0; r < 15; r += 1) {
    for (let c = 0; c < 15; c += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      const key = `${r}-${c}`;
      if (r >= 0 && r <= 5 && c >= 0 && c <= 5) cell.classList.add("home", "red");
      else if (r >= 0 && r <= 5 && c >= 9 && c <= 14) cell.classList.add("home", "green");
      else if (r >= 9 && r <= 14 && c >= 9 && c <= 14) cell.classList.add("home", "yellow");
      else if (r >= 9 && r <= 14 && c >= 0 && c <= 5) cell.classList.add("home", "blue");
      else if (r >= 6 && r <= 8 && c >= 6 && c <= 8) cell.classList.add("center");
      else if (pathLookup.has(key)) {
        cell.classList.add("path");
        if ([1, 14, 27, 40].includes(pathLookup.get(key))) cell.classList.add("safe");
      }
      cell.dataset.path = pathLookup.has(key) ? pathLookup.get(key) : "";
      els.ludoBoard.appendChild(cell);
    }
  }
}

function buildLadderBoard() {
  els.ladderBoard.innerHTML = "";
  for (let row = 9; row >= 0; row -= 1) {
    const leftToRight = row % 2 === 0;
    for (let col = 0; col < 10; col += 1) {
      const n = row * 10 + (leftToRight ? col + 1 : 10 - col);
      const cell = document.createElement("div");
      cell.className = "ladder-cell";
      cell.dataset.square = n;
      cell.textContent = n;
      if (snakes[n] || ladders[n]) {
        const special = document.createElement("span");
        special.className = "special";
        special.textContent = snakes[n] ? "S" : "L";
        cell.appendChild(special);
      }
      els.ladderBoard.appendChild(cell);
    }
  }
}

function renderPieces() {
  document.querySelectorAll(".piece-stack, .token-row").forEach((node) => node.remove());
  state.players.forEach((player) => {
    const ludoIndex = player.ludo < 0 ? player.start : player.ludo % ludoPath.length;
    const ludoCell = els.ludoBoard.querySelector(`[data-path="${ludoIndex}"]`);
    if (ludoCell) {
      let stack = ludoCell.querySelector(".piece-stack");
      if (!stack) {
        stack = document.createElement("div");
        stack.className = "piece-stack";
        ludoCell.appendChild(stack);
      }
      const piece = document.createElement("span");
      piece.className = "piece";
      piece.style.background = player.value;
      stack.appendChild(piece);
    }

    const ladderCell = els.ladderBoard.querySelector(`[data-square="${player.ladder}"]`);
    if (ladderCell) {
      let row = ladderCell.querySelector(".token-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "token-row";
        ladderCell.appendChild(row);
      }
      const token = document.createElement("span");
      token.className = "ladder-token";
      token.style.background = player.value;
      row.appendChild(token);
    }
  });
}

function renderPlayers() {
  els.players.innerHTML = "";
  state.players.forEach((player, index) => {
    const card = document.createElement("article");
    card.className = `player-card ${index === state.turn && state.started ? "active" : ""}`;
    card.innerHTML = `
      <span class="dot" style="background:${player.value}"></span>
      <div>
        <strong>${player.name}</strong>
        <div class="stats">Ludo ${player.ludo < 0 ? "home" : player.ludo + 1}/57 | Ladder ${player.ladder}/100</div>
      </div>
      <strong>${player.coins}</strong>
    `;
    els.players.appendChild(card);
  });
}

function render() {
  els.bankCoins.textContent = state.bank;
  els.diceFace.textContent = state.dice;
  els.rollButton.disabled = !state.started;
  els.joinBonusButton.disabled = state.bonusCollected;
  els.turnLabel.textContent = state.started ? `${currentPlayer().name}'s turn` : "Set up your table";
  els.ludoBoard.classList.toggle("hidden", state.mode !== "ludo");
  els.ladderBoard.classList.toggle("hidden", state.mode !== "ladder");
  els.ludoMode.classList.toggle("active", state.mode === "ludo");
  els.ladderMode.classList.toggle("active", state.mode === "ladder");
  renderPlayers();
  renderPieces();
}

function currentPlayer() {
  return state.players[state.turn] || state.players[0];
}

function nextTurn() {
  state.turn = (state.turn + 1) % state.players.length;
}

function award(player, amount) {
  player.coins += amount;
  state.bank += amount;
}

function moveLudo(player, dice) {
  if (player.wonLudo) return `${player.name} already finished Ludo.`;
  if (player.ludo < 0 && dice !== 6) return `${player.name} needs a 6 to leave home.`;
  if (player.ludo < 0) {
    player.ludo = player.start;
    award(player, 10);
    return `${player.name} entered Ludo and earned 10 coins.`;
  }
  player.ludo += dice;
  if (player.ludo >= 56) {
    player.ludo = 56;
    player.wonLudo = true;
    award(player, 50);
    return `${player.name} finished Ludo and won 50 coins.`;
  }
  award(player, 5);
  return `${player.name} moved ${dice} spaces and earned 5 coins.`;
}

function moveLadder(player, dice) {
  if (player.wonLadder) return `${player.name} already reached 100.`;
  const target = player.ladder + dice;
  if (target > 100) return `${player.name} needs an exact roll to reach 100.`;
  player.ladder = target;
  let note = `${player.name} moved to ${target}.`;
  if (ladders[player.ladder]) {
    player.ladder = ladders[player.ladder];
    award(player, 20);
    note += ` Ladder climb to ${player.ladder}, plus 20 coins.`;
  } else if (snakes[player.ladder]) {
    player.ladder = snakes[player.ladder];
    player.coins = Math.max(0, player.coins - 10);
    note += ` Snake slide to ${player.ladder}, minus 10 coins.`;
  } else {
    award(player, 5);
    note += " Earned 5 coins.";
  }
  if (player.ladder === 100) {
    player.wonLadder = true;
    award(player, 50);
    note += " Finished Snake & Ladder for 50 coins.";
  }
  return note;
}

function rollDice() {
  const player = currentPlayer();
  const dice = Math.floor(Math.random() * 6) + 1;
  state.dice = dice;
  const result = state.mode === "ludo" ? moveLudo(player, dice) : moveLadder(player, dice);
  els.message.textContent = result;
  if (dice !== 6) nextTurn();
  else els.message.textContent += " Rolled a 6, play again.";
  render();
}

function startGame() {
  const count = Number(els.playerCount.value);
  state.players = makePlayers(count);
  state.started = true;
  state.turn = 0;
  state.dice = "-";
  els.message.textContent = `${count} players joined. ${currentPlayer().name} starts.`;
  render();
}

function resetGame() {
  state = {
    started: false,
    mode: "ludo",
    players: makePlayers(Number(els.playerCount.value)),
    turn: 0,
    dice: "-",
    bank: 0,
    bonusCollected: false
  };
  els.message.textContent = "New table ready. Collect the joining bonus to boost all players.";
  render();
}

els.joinBonusButton.addEventListener("click", () => {
  state.bonusCollected = true;
  state.players = makePlayers(Number(els.playerCount.value));
  state.bank = state.players.reduce((sum, player) => sum + player.coins, 0);
  els.message.textContent = "Joining bonus collected: 100 coins for every player.";
  render();
});

els.startButton.addEventListener("click", startGame);
els.rollButton.addEventListener("click", rollDice);
els.resetButton.addEventListener("click", resetGame);
els.ludoMode.addEventListener("click", () => {
  state.mode = "ludo";
  els.message.textContent = "Ludo mode active.";
  render();
});
els.ladderMode.addEventListener("click", () => {
  state.mode = "ladder";
  els.message.textContent = "Snake & Ladder mode active.";
  render();
});
els.playerCount.addEventListener("change", () => {
  if (!state.started) {
    state.players = makePlayers(Number(els.playerCount.value));
    state.bank = state.players.reduce((sum, player) => sum + player.coins, 0);
    render();
  }
});

buildLudoBoard();
buildLadderBoard();
state.players = makePlayers(Number(els.playerCount.value));
render();
