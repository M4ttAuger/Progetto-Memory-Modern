const carte = document.querySelectorAll(".carta");
const modale = document.querySelector(".modal");
const giocaDinuovo = modale.querySelector(".giocaDinuovo");

// New leaderboard elements
const toggleLeaderboard = document.getElementById("toggleLeaderboard");
const closeLeaderboard = document.getElementById("closeLeaderboard");
const leaderboard = document.getElementById("leaderboard");
const leaderboardContent = document.getElementById("leaderboardContent");

let cartaGirata = false;
let bloccaBoard = false;
let timerPartita = null;
let tempo = null;
let primaCarta, secondaCarta;

function giraCarta() {
  if (!timerPartita) avviaPartita();
  if (bloccaBoard) return;
  if (this === primaCarta) return;
  this.classList.add("flip");

  if (!cartaGirata) {
    cartaGirata = true;
    primaCarta = this;
    return;
  }

  secondaCarta = this;

  controllaCorrispondenza();
}

function disabilitaCarte() {
  primaCarta.removeEventListener("click", giraCarta);
  secondaCarta.removeEventListener("click", giraCarta);

  resetBoard();
  carteTerminate();
}

function rigiraCarte() {
  bloccaBoard = true;

  setTimeout(() => {
    primaCarta.classList.remove("flip");
    secondaCarta.classList.remove("flip");
    resetBoard();
  }, 1500);
}

function resetBoard() {
  [cartaGirata, bloccaBoard] = [false, false];
  [primaCarta, secondaCarta] = [null, null];
}

function carteTerminate() {
  const carteGirate = document.querySelectorAll(".flip");
  if (carteGirate.length === carte.length) {
    const body = document.body;
    modale.removeAttribute("hidden");
    modale.classList.add("active");
    body.classList.add("vittoria");
    clearInterval(timerPartita);

    salvaPartita();

    // Aggiungi coriandoli colorati!
    const jsConfetti = new JSConfetti();
    jsConfetti.addConfetti({
      confettiNumber: 80,
      confettiRadius: 8,
      confettiColors: [
        "#bf9aca",
        "#ff6b6b",
        "#4ecdc4",
        "#45b7d1",
        "#96ceb4",
        "#feca57",
        "#ff9ff3",
        "#54a0ff",
      ],
    });
  }
}

function avviaPartita() {
  const secondiHtml = document.querySelector(".timer__secondi");
  const minutiHtml = document.querySelector(".timer__minuti");
  const inizioPartita = Date.now();
  timerPartita = setInterval(() => {
    const ora = Date.now();
    const tempoPassato = ora - inizioPartita;
    tempo = new Date(tempoPassato);
    secondiHtml.innerText = `${
      tempo.getSeconds() < 10 ? "0" + tempo.getSeconds() : tempo.getSeconds()
    }`;
    minutiHtml.innerText = `${
      tempo.getMinutes() < 10 ? "0" + tempo.getMinutes() : tempo.getMinutes()
    }`;
  }, 1000);
}

function salvaPartita() {
  const username = prompt("Inserisci il tuo nome:");
  let classifica;
  try {
    classifica = JSON.parse(localStorage.getItem("classifica")) || [];
  } catch (error) {
    classifica = [];
  }
  classifica.push({
    username: username,
    tempo: new Intl.DateTimeFormat("it-IT", {
      minute: "numeric",
      second: "numeric",
    }).format(tempo),
  });
  localStorage.setItem("classifica", JSON.stringify(classifica));

  // Update leaderboard display
  renderLeaderboard();
}

// New leaderboard functions
function toggleLeaderboardPanel() {
  leaderboard.classList.toggle("open");
}

function closeLeaderboardPanel() {
  leaderboard.classList.remove("open");
}

function renderLeaderboard() {
  const classifica = JSON.parse(localStorage.getItem("classifica")) || [];

  if (classifica.length === 0) {
    leaderboardContent.innerHTML =
      '<div class="empty-leaderboard">Nessun punteggio ancora! 🎮</div>';
    return;
  }

  classifica.sort(ordinaClassifica);

  const leaderboardHTML = `
    <ul class="leaderboard-list">
      ${classifica
        .map(
          (record, index) => `
        <li class="leaderboard-item ${index === 0 ? "first" : ""}">
          <div>
            <div class="player-name">${index + 1}. ${record.username}</div>
          </div>
          <div class="player-time">${record.tempo}</div>
        </li>
      `
        )
        .join("")}
    </ul>
  `;

  leaderboardContent.innerHTML = leaderboardHTML;
}

function ordinaClassifica(a, b) {
  const tempoA = a.tempo.split(":");
  const tempoB = b.tempo.split(":");
  const [minutiA, minutiB] = [tempoA[0], tempoB[0]];
  const [secondiA, secondiB] = [tempoA[1], tempoB[1]];
  const dataA = new Date(0);
  dataA.setSeconds(secondiA);
  dataA.setMinutes(minutiA);
  const dataB = new Date(0);
  dataB.setSeconds(secondiB);
  dataB.setMinutes(minutiB);
  return dataA > dataB ? 1 : -1;
}

(function () {
  // Shuffle cards using DOM reordering for CSS Grid
  const board = document.querySelector(".board");
  const cardsArray = Array.from(carte);

  // Fisher-Yates shuffle
  for (let i = cardsArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardsArray[i], cardsArray[j]] = [cardsArray[j], cardsArray[i]];
  }

  // Re-append in shuffled order
  cardsArray.forEach((carta) => board.appendChild(carta));

  // Initialize leaderboard
  renderLeaderboard();
})();

carte.forEach((carta) => carta.addEventListener("click", giraCarta));

function controllaCorrispondenza() {
  let corrisponde = primaCarta.dataset.forma === secondaCarta.dataset.forma;

  corrisponde ? disabilitaCarte() : rigiraCarte();
}

giocaDinuovo.addEventListener("click", () => location.reload());

// New leaderboard event listeners
toggleLeaderboard.addEventListener("click", toggleLeaderboardPanel);
closeLeaderboard.addEventListener("click", closeLeaderboardPanel);

// Close leaderboard when clicking outside
document.addEventListener("click", (e) => {
  if (
    leaderboard.classList.contains("open") &&
    !leaderboard.contains(e.target) &&
    !toggleLeaderboard.contains(e.target)
  ) {
    closeLeaderboardPanel();
  }
});
