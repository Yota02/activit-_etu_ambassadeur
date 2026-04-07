/* =======================================================
   app.js – Activité : Associer thématiques et phrases
======================================================= */

// ----------------------------------------------------------
// DONNÉES
// ----------------------------------------------------------

const THEMES = [
  {
    id: 'infos',
    name: 'Infos',
    step: 'Étape 1',
    icon: '📊',
    description: 'Les données brutes',
  },
  {
    id: 'organiser',
    name: 'Organiser',
    step: 'Étape 2',
    icon: '🗂️',
    description: 'Mettre en ordre',
  },
  {
    id: 'comprendre',
    name: 'Comprendre',
    step: 'Étape 3',
    icon: '🔍',
    description: 'Analyser & calculer',
  },
  {
    id: 'decider',
    name: 'Décider',
    step: 'Étape 4',
    icon: '✅',
    description: 'Agir sur les résultats',
  },
];

const CARDS = [
  { id: 'card-1', text: 'Notes d\'élèves',      correctTheme: 'infos'      },
  { id: 'card-2', text: 'Données en désordre',  correctTheme: 'infos'      },
  { id: 'card-3', text: 'Trier les notes',      correctTheme: 'organiser'  },
  { id: 'card-4', text: 'Faire une moyenne',    correctTheme: 'comprendre' },
  { id: 'card-5', text: 'Comparer',             correctTheme: 'comprendre' },
  { id: 'card-6', text: 'Décider qui passe',    correctTheme: 'decider'    },
];

// ----------------------------------------------------------
// ÉTAT
// ----------------------------------------------------------

let draggedCardId = null;
let touchStartX = 0;
let touchStartY = 0;
let ghost = null; // fantôme tactile

// ----------------------------------------------------------
// INITIALISATION
// ----------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  buildThemeColumns();
  buildPalette();
});

function buildThemeColumns() {
  const grid = document.getElementById('themes-grid');
  grid.innerHTML = '';

  THEMES.forEach(t => {
    const col = document.createElement('div');
    col.className = 'theme-col';
    col.dataset.theme = t.id;
    col.id = `theme-${t.id}`;

    col.innerHTML = `
      <div class="theme-header">
        <div class="theme-icon">${t.icon}</div>
        <div>
          <div class="theme-step">${t.step}</div>
          <div class="theme-name">${t.name}</div>
        </div>
      </div>
      <div class="drop-zone" id="zone-${t.id}" data-theme="${t.id}" data-hint="Dépose ici…"></div>
    `;

    // Événements drag & drop desktop
    const zone = col.querySelector('.drop-zone');
    col.addEventListener('dragover',  onDragOver);
    col.addEventListener('dragleave', onDragLeave);
    col.addEventListener('drop',      onDrop);

    grid.appendChild(col);
  });
}

function buildPalette() {
  const palette = document.getElementById('palette');
  palette.innerHTML = '';

  // Mélange aléatoire
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5);

  shuffled.forEach(c => {
    palette.appendChild(createCardElement(c));
  });
}

function createCardElement(cardData) {
  const el = document.createElement('div');
  el.className = 'card';
  el.id = cardData.id;
  el.textContent = cardData.text;
  el.draggable = true;

  // Desktop drag events
  el.addEventListener('dragstart', onDragStart);
  el.addEventListener('dragend',   onDragEnd);

  // Touch events (mobile)
  el.addEventListener('touchstart', onTouchStart, { passive: false });
  el.addEventListener('touchmove',  onTouchMove,  { passive: false });
  el.addEventListener('touchend',   onTouchEnd,   { passive: false });

  return el;
}

// ----------------------------------------------------------
// DRAG & DROP – DESKTOP
// ----------------------------------------------------------

function onDragStart(e) {
  draggedCardId = e.currentTarget.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', draggedCardId);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  // Ignore si on reste dans l'enfant
  if (e.currentTarget.contains(e.relatedTarget)) return;
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  const col = e.currentTarget;
  col.classList.remove('drag-over');

  const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
  if (!cardId) return;

  const card = document.getElementById(cardId);
  if (!card) return;

  const themeId = col.dataset.theme;
  dropCardInZone(card, themeId);
}

// ----------------------------------------------------------
// DRAG & DROP – TACTILE (mobile)
// ----------------------------------------------------------

function onTouchStart(e) {
  const card = e.currentTarget;
  draggedCardId = card.id;

  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;

  // Créer un fantôme visuel
  ghost = card.cloneNode(true);
  ghost.classList.add('card');
  ghost.style.cssText = `
    position: fixed;
    z-index: 9999;
    pointer-events: none;
    opacity: 0.85;
    width: ${card.offsetWidth}px;
    transform: rotate(2deg) scale(1.05);
    left: ${touch.clientX - card.offsetWidth / 2}px;
    top:  ${touch.clientY - 20}px;
    transition: none;
  `;
  document.body.appendChild(ghost);
  card.classList.add('dragging');
  e.preventDefault();
}

function onTouchMove(e) {
  if (!ghost) return;
  const touch = e.touches[0];
  ghost.style.left = `${touch.clientX - parseInt(ghost.style.width) / 2}px`;
  ghost.style.top  = `${touch.clientY - 20}px`;

  // Highlight colonne sous le doigt
  ghost.style.display = 'none';
  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  ghost.style.display = '';

  document.querySelectorAll('.theme-col').forEach(c => c.classList.remove('drag-over'));
  const col = el && el.closest('.theme-col');
  if (col) col.classList.add('drag-over');
  e.preventDefault();
}

function onTouchEnd(e) {
  if (ghost) { ghost.remove(); ghost = null; }

  const touch = e.changedTouches[0];
  const card = document.getElementById(draggedCardId);
  if (card) card.classList.remove('dragging');

  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  document.querySelectorAll('.theme-col').forEach(c => c.classList.remove('drag-over'));

  const col = el && el.closest('.theme-col');
  if (col && draggedCardId) {
    dropCardInZone(card, col.dataset.theme);
  }

  draggedCardId = null;
}

// ----------------------------------------------------------
// LOGIQUE DE DÉPÔT
// ----------------------------------------------------------

function dropCardInZone(card, themeId) {
  // Retirer de la classe correct/incorrect préexistante
  card.classList.remove('correct', 'incorrect');

  const zone = document.getElementById(`zone-${themeId}`);
  if (!zone) return;

  zone.appendChild(card);
  updateDropZoneState(zone);

  // Retirer la carte de la zone précédente si vide
  document.querySelectorAll('.drop-zone').forEach(z => {
    if (z !== zone) updateDropZoneState(z);
  });

  updatePaletteState();
  showToast(`"${card.textContent}" placée dans "${getThemeName(themeId)}" !`);
}

function updateDropZoneState(zone) {
  const hasCards = zone.querySelectorAll('.card').length > 0;
  zone.classList.toggle('has-cards', hasCards);
}

function updatePaletteState() {
  const palette = document.getElementById('palette');
  // Rien de spécial, le CSS gère le message vide
  palette.dispatchEvent(new Event('change'));
}

function getThemeName(id) {
  return THEMES.find(t => t.id === id)?.name ?? id;
}

// ----------------------------------------------------------
// VÉRIFICATION
// ----------------------------------------------------------

function checkAnswers() {
  let correct = 0;
  let placed  = 0;

  CARDS.forEach(c => {
    const card = document.getElementById(c.id);
    if (!card) return;

    const zone = card.closest('.drop-zone');
    if (!zone) return; // encore dans la palette

    placed++;
    card.classList.remove('correct', 'incorrect');

    if (zone.dataset.theme === c.correctTheme) {
      card.classList.add('correct');
      correct++;
    } else {
      card.classList.add('incorrect');
    }
  });

  const total = CARDS.length;
  const bar = document.getElementById('score-bar');
  const content = document.getElementById('score-content');
  bar.classList.remove('hidden', 'success', 'partial', 'error');

  if (placed < total) {
    bar.classList.add('partial');
    content.innerHTML = `⚠️ Tu n'as placé que <strong>${placed}/${total}</strong> phrases. Place-les toutes avant de vérifier !`;
  } else if (correct === total) {
    bar.classList.add('success');
    content.innerHTML = `🎉 Parfait ! <strong>${correct}/${total}</strong> réponses correctes. Bravo !`;
    launchConfetti();
  } else {
    bar.classList.add(correct >= total / 2 ? 'partial' : 'error');
    content.innerHTML = `${correct === 0 ? '❌' : '🔶'} <strong>${correct}/${total}</strong> correctes. Les cartes en rouge sont mal placées.`;
  }
}

// ----------------------------------------------------------
// RÉINITIALISATION
// ----------------------------------------------------------

function resetActivity() {
  // Remettre toutes les cartes dans la palette
  CARDS.forEach(c => {
    const card = document.getElementById(c.id);
    if (card) {
      card.classList.remove('correct', 'incorrect');
      document.getElementById('palette').appendChild(card);
    }
  });

  // Réinitialiser les drop zones
  document.querySelectorAll('.drop-zone').forEach(z => {
    updateDropZoneState(z);
  });

  // Masquer le score
  const bar = document.getElementById('score-bar');
  bar.classList.add('hidden');

  // Remélanger la palette
  const palette = document.getElementById('palette');
  const cards = [...palette.querySelectorAll('.card')];
  cards.sort(() => Math.random() - 0.5).forEach(c => palette.appendChild(c));

  showToast('🔄 Activité réinitialisée !');
}

// ----------------------------------------------------------
// TOAST
// ----------------------------------------------------------

let toastTimer = null;

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
}

// ----------------------------------------------------------
// CONFETTI (succès total)
// ----------------------------------------------------------

function launchConfetti() {
  const colors = ['#6366f1','#a78bfa','#34d399','#fbbf24','#60a5fa','#f472b6'];
  for (let i = 0; i < 80; i++) {
    createConfettiPiece(colors[Math.floor(Math.random() * colors.length)]);
  }
}

function createConfettiPiece(color) {
  const el = document.createElement('div');
  const size = 6 + Math.random() * 10;
  el.style.cssText = `
    position: fixed;
    z-index: 99999;
    pointer-events: none;
    width: ${size}px;
    height: ${size}px;
    background: ${color};
    border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    left: ${Math.random() * 100}vw;
    top: -10px;
    opacity: 1;
  `;
  document.body.appendChild(el);

  const duration = 1800 + Math.random() * 1500;
  const xDrift   = (Math.random() - 0.5) * 200;

  el.animate([
    { transform: `translate(0, 0) rotate(0deg)`,             opacity: 1 },
    { transform: `translate(${xDrift}px, 100vh) rotate(${Math.random()*720}deg)`, opacity: 0 },
  ], { duration, easing: 'cubic-bezier(.25,.46,.45,.94)' })
    .onfinish = () => el.remove();
}
