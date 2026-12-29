'use strict';
const pois = {
  'lift-1': { type: 'lift', name: 'Seggiovia Tofana Express', level: 4, updated: '4 min fa', trend: 'In calo' },
  'lift-2': { type: 'lift', name: 'Cabinovia Freccia nel Cielo', level: 2, updated: '2 min fa', trend: 'Stabile' },
  'lift-3': { type: 'lift', name: 'Seggiovia Rumerlo', level: 5, updated: '1 min fa', trend: 'In aumento' },
  'baita-1': { type: 'baita', name: 'Baita Roccenera', level: 3, updated: '6 min fa', price: '€€', rating: '4.7 ★' }
};
const colors = { 1: '#22c55e', 2: '#84cc16', 3: '#facc15', 4: '#f97316', 5: '#ef4444' };
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
let selectedId = 'lift-1', toastTimer;

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// innerHTML usa solo i dati fissi qui sopra. Se arriveranno da utenti o server, vanno prima resi sicuri.
function renderSheet() {
  const p = pois[selectedId], lift = p.type === 'lift';
  const head = `<div class="sheet-header"><span class="qassist-badge" style="background:linear-gradient(90deg,#334155,${colors[p.level]})">Q Assist · Livello ${p.level}</span><span>${lift ? p.trend : 'Affollamento rifugio'}</span></div>
    <div class="sheet-title">${p.name}</div><div class="sheet-meta">Aggiornato ${p.updated} · ${lift ? 'Dati dimostrativi' : p.rating}</div>`;
  const body = lift
    ? `<div class="level-bar">${[1,2,3,4,5].map(n => `<button class="lvl-dot ${n === p.level ? 'active' : ''}" style="background:${colors[n]}" data-level="${n}">${n}</button>`).join('')}</div>
       <div class="sheet-actions"><button class="btn btn-primary" data-action="confirm">È ancora così</button><button class="btn" data-toast="Tocca un numero da 1 a 5">🔔 Segnala</button></div>`
    : `<div class="baita-grid"><button class="baita-btn" data-toast="4.7 ★ su 128 recensioni">⭐ Recensioni</button><button class="baita-btn" data-toast="Spesa media: 20-30€">💳 Costo medio ${p.price}</button><button class="baita-btn" data-toast="14 foto della community oggi">🖼️ Foto community</button><button class="baita-btn" data-toast="Prenotazione tavolo disponibile">🌐 Contatti e link</button></div>`;
  $('#sheet').innerHTML = head + body;
}

function select(id) {
  selectedId = id;
  $$('.pin').forEach(p => p.classList.toggle('selected', p.dataset.id === id));
  renderSheet();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { id, level, action, toast, tab } = b.dataset;
  const p = pois[selectedId];
  if (id) select(id);
  if (toast) showToast(toast);
  if (level) {
    p.level = Number(level);
    p.updated = 'adesso';
    $(`.pin[data-id="${selectedId}"]`).style.background = colors[p.level];
    renderSheet();
    showToast(`Livello aggiornato a ${p.level} · Grazie!`);
  }
  if (tab) {
    $$('.nav-item').forEach(i => i.classList.toggle('active', i === b));
    showToast(`Sezione ${tab}`);
  }
  if (action === 'confirm') { p.updated = 'adesso'; renderSheet(); showToast('Stato confermato!'); }
  if (action === 'open') $('#qaModal').classList.add('open');
  if (action === 'close') $('#qaModal').classList.remove('open');
  if (action === 'radar') {
    $$('.friend-dot').forEach(d => d.classList.toggle('visible'));
    $('#qaModal').classList.remove('open');
    showToast($('.friend-dot.visible') ? 'Radar Amici attivo' : 'Radar Amici disattivato');
  }
});

$('#searchInput').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  const match = q.length > 2 && Object.keys(pois).find(k => pois[k].name.toLowerCase().includes(q));
  if (match) select(match);
});

renderSheet();
