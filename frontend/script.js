// ---------- floating hearts background ----------
(function spawnHearts() {
  const layer = document.getElementById("hearts");
  const glyphs = ["💗", "💕", "❤️", "💓", "🩷", "💞"];
  const count = window.innerWidth < 480 ? 14 : 22;
  for (let i = 0; i < count; i++) {
    const h = document.createElement("span");
    h.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    h.style.left = Math.random() * 100 + "vw";
    h.style.fontSize = 0.9 + Math.random() * 1.8 + "rem";
    h.style.animationDuration = 7 + Math.random() * 9 + "s";
    h.style.animationDelay = Math.random() * 9 + "s";
    layer.appendChild(h);
  }
})();

// ---------- state ----------
const answers = { will_date: "Yes", food: "", place: "" };
const steps = Array.from(document.querySelectorAll(".step"));
const dots = Array.from(document.querySelectorAll(".dot"));
let current = 0;

function goTo(index) {
  steps[current].classList.remove("active");
  current = index;
  steps[current].classList.add("active");
  dots.forEach((d, i) => d.classList.toggle("active", i <= current && current < 3));
  if (current === 3) buildSummary();
}

// ---------- the runaway "No" button ----------
const noBtn = document.getElementById("noBtn");
const hint1 = document.getElementById("hint1");
const teases = [
  "(go on, you know you want to)",
  "(nice try 😏)",
  "(that button is shy)",
  "(it keeps running away...)",
  "(just say yes already 🥹)",
  "(the 'No' is purely decorative)",
];
let teaseIdx = 0;

function dodge() {
  const card = document.getElementById("card");
  const cardRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  // keep it roaming inside the card, away from its origin
  const maxX = cardRect.width - btnRect.width - 24;
  const maxY = cardRect.height - btnRect.height - 24;
  const x = (Math.random() - 0.5) * Math.min(maxX, 240);
  const y = (Math.random() - 0.5) * Math.min(maxY, 160);
  noBtn.style.transform = `translate(${x}px, ${y}px) rotate(${(Math.random() - 0.5) * 24}deg)`;
  teaseIdx = (teaseIdx + 1) % teases.length;
  hint1.textContent = teases[teaseIdx];
}

// dodge on hover (desktop) and on touch/tap attempts (mobile)
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("pointerenter", dodge);
noBtn.addEventListener("touchstart", (e) => { e.preventDefault(); dodge(); }, { passive: false });
noBtn.addEventListener("click", (e) => { e.preventDefault(); dodge(); });

// ---------- working "yes" answers ----------
document.querySelectorAll("[data-answer]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = btn.closest(".step").dataset.step;
    const value = btn.dataset.answer;
    if (step === "1") {
      answers.will_date = "Yes";
      goTo(1);
    } else if (step === "2") {
      answers.food = value; // Pizza
      goTo(2);
    } else if (step === "3") {
      answers.place = value; // Lebanon
      save();
      goTo(3);
    }
  });
});

// ---------- "dead" buttons that look real but do nothing ----------
document.querySelectorAll("[data-dead]").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.remove("shake");
    void btn.offsetWidth; // restart animation
    btn.classList.add("shake");
  });
});

// ---------- summary ----------
function buildSummary() {
  const recap = document.getElementById("recap");
  recap.innerHTML = `
    <li><span class="ico">💌</span> Date? <b>${answers.will_date}!</b></li>
    <li><span class="ico">🍕</span> Eating <b>${answers.food}</b></li>
    <li><span class="ico">🇱🇧</span> In <b>${answers.place}</b></li>
  `;
}

// ---------- persist to Flask + Postgres ----------
function save() {
  fetch("/api/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
  }).catch(() => { /* don't ruin the moment if offline */ });
}
