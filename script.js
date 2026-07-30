const STORAGE_KEY = 'skillswap-tickets';

const form = document.getElementById('ticketForm');
const board = document.getElementById('ticketBoard');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');

function loadTickets() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : seedTickets();
}

function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function seedTickets() {
  const seed = [
    { id: 1, name: 'Amara', offer: 'Beginner yoga sessions', seek: 'Help with resumes', contact: 'amara@example.com' },
    { id: 2, name: 'Devon', offer: 'Basic car maintenance', seek: 'Photography tips', contact: '@devonshoots' },
    { id: 3, name: 'Lena', offer: 'Conversational Mandarin', seek: 'Guitar for beginners', contact: 'lena@example.com' }
  ];
  saveTickets(seed);
  return seed;
}

function render(filterText = '') {
  const tickets = loadTickets();
  const term = filterText.trim().toLowerCase();

  const filtered = term
    ? tickets.filter(t =>
        t.offer.toLowerCase().includes(term) ||
        t.seek.toLowerCase().includes(term) ||
        t.name.toLowerCase().includes(term)
      )
    : tickets;

  board.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  filtered.slice().reverse().forEach(ticket => {
    const card = document.createElement('div');
    card.className = 'ticket';
    card.innerHTML = `
      <div class="ticket-top">
        <span>#${String(ticket.id).padStart(4, '0')}</span>
        <span>${ticket.name}</span>
      </div>
      <div class="ticket-sides">
        <div class="ticket-side">
          <span class="ticket-label">OFFERING</span>
          <div class="ticket-skill">${escapeHtml(ticket.offer)}</div>
        </div>
        <div class="ticket-perf"></div>
        <div class="ticket-side">
          <span class="ticket-label">SEEKING</span>
          <div class="ticket-skill">${escapeHtml(ticket.seek)}</div>
        </div>
      </div>
      <div class="ticket-footer">
        <span>${escapeHtml(ticket.contact)}</span>
        <button class="delete-btn" data-id="${ticket.id}">Remove</button>
      </div>
    `;
    board.appendChild(card);
  });

  board.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const remaining = loadTickets().filter(t => t.id !== id);
      saveTickets(remaining);
      render(searchInput.value);
    });
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const offer = document.getElementById('offer').value.trim();
  const seek = document.getElementById('seek').value.trim();
  const contact = document.getElementById('contact').value.trim();

  if (!name || !offer || !seek || !contact) return;

  const tickets = loadTickets();
  const nextId = tickets.length ? Math.max(...tickets.map(t => t.id)) + 1 : 1;

  tickets.push({ id: nextId, name, offer, seek, contact });
  saveTickets(tickets);

  form.reset();
  render(searchInput.value);
  document.getElementById('board').scrollIntoView({ behavior: 'smooth' });
});

searchInput.addEventListener('input', () => render(searchInput.value));

render();
