import './style.css';
import { isSupabaseConfigured, supabase } from './supabase.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#game');
const ctx = canvas.getContext('2d');
const tile = 20;
const cells = canvas.width / tile;
let snake, food, direction, nextDirection, score, timer, running, paused, gameOver;
let user = null;
let authMode = 'signin';

function setMessage(selector, text, kind = '') {
  const element = $(selector);
  element.textContent = text;
  element.className = `message ${kind}`;
}

function resetGame() {
  clearInterval(timer);
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = direction;
  score = 0;
  running = false;
  paused = false;
  gameOver = false;
  $('#score').textContent = score;
  $('#game-overlay').classList.remove('is-hidden');
  $('#game-overlay strong').textContent = 'Ready when you are';
  $('#game-overlay span:not(.overlay-icon)').textContent = 'Use arrow keys or WASD to move';
  $('#start-button').textContent = 'Start game';
  $('#game-message').textContent = '';
  placeFood();
  draw();
}

function placeFood() {
  do { food = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) }; }
  while (snake.some((part) => part.x === food.x && part.y === food.y));
}

function draw() {
  ctx.fillStyle = '#111711';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(190, 220, 185, 0.045)';
  ctx.lineWidth = 1;
  for (let i = tile; i < canvas.width; i += tile) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
  }
  ctx.fillStyle = '#f1a373';
  ctx.shadowColor = '#f1a373'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(food.x * tile + tile / 2, food.y * tile + tile / 2, 6, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#d7ff72' : '#8ebc4e';
    ctx.beginPath(); ctx.roundRect(part.x * tile + 2, part.y * tile + 2, tile - 4, tile - 4, 6); ctx.fill();
  });
}

function startGame() {
  if (running && paused) {
    paused = false;
    $('#game-overlay').classList.add('is-hidden');
    timer = setInterval(step, Math.max(65, 125 - score));
    return;
  }
  if (running || (!user && isSupabaseConfigured)) {
    if (!user && isSupabaseConfigured) setMessage('#game-message', 'Sign in first to play and save your score.', 'error');
    return;
  }
  resetGame();
  running = true;
  $('#game-overlay').classList.add('is-hidden');
  timer = setInterval(step, Math.max(65, 125 - score));
}

function step() {
  direction = nextDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const ate = head.x === food.x && head.y === food.y;
  if (head.x < 0 || head.y < 0 || head.x >= cells || head.y >= cells || (ate ? snake : snake.slice(0, -1)).some((part) => part.x === head.x && part.y === head.y)) {
    endGame(); return;
  }
  snake.unshift(head);
  if (ate) { score += 10; $('#score').textContent = score; placeFood(); }
  else snake.pop();
  draw();
}

async function endGame() {
  clearInterval(timer);
  running = false;
  gameOver = true;
  $('#game-overlay').classList.remove('is-hidden');
  $('#game-overlay strong').textContent = 'Run over';
  $('#game-overlay span:not(.overlay-icon)').textContent = `You scored ${score} points`;
  $('#start-button').textContent = 'Play again';
  if (score > 0 && user && supabase) {
    setMessage('#game-message', 'Saving your score…');
    const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Player';
    const { error } = await supabase.from('scores').insert({ user_id: user.id, display_name: name, score });
    if (error) setMessage('#game-message', `Could not save score: ${error.message}`, 'error');
    else { setMessage('#game-message', 'Score saved to the global leaderboard.', 'success'); loadLeaderboard(); }
  } else if (!user && isSupabaseConfigured) {
    setMessage('#game-message', 'Sign in to save your run to the leaderboard.', 'error');
  }
}

function handleKey(event) {
  const keys = { ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 } };
  if (event.code === 'Space' && running) {
    event.preventDefault();
    paused = !paused;
    clearInterval(timer);
    if (paused) {
      $('#game-overlay').classList.remove('is-hidden');
      $('#game-overlay strong').textContent = 'Paused';
      $('#game-overlay span:not(.overlay-icon)').textContent = 'Take a breath';
      $('#start-button').textContent = 'Resume';
    } else startGame();
    return;
  }
  const next = keys[event.key] || keys[event.key.toLowerCase()];
  if (!next) return;
  event.preventDefault();
  if (next.x !== -direction.x || next.y !== -direction.y) nextDirection = next;
  if (!running && !gameOver && !paused) startGame();
}

async function loadLeaderboard() {
  const list = $('#leaderboard');
  if (!isSupabaseConfigured) {
    list.innerHTML = '<li class="empty-row">Connect Supabase to load scores.</li>';
    return;
  }
  const { data, error } = await supabase.from('scores').select('display_name, score').order('score', { ascending: false }).limit(10);
  if (error) { list.innerHTML = '<li class="empty-row">Could not load scores. Check your Supabase setup.</li>'; return; }
  if (!data.length) { list.innerHTML = '<li class="empty-row">No scores yet. Set the first record!</li>'; return; }
  list.innerHTML = data.map((row, i) => `<li class="leader-row"><span class="rank">${String(i + 1).padStart(2, '0')}</span><span class="player-name">${escapeHtml(row.display_name)}</span><strong>${Number(row.score).toLocaleString()}<small> pts</small></strong></li>`).join('');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function updateAuthUI(currentUser) {
  user = currentUser;
  $('#session-status').textContent = currentUser ? '● Connected' : 'Not signed in';
  $('#session-status').classList.toggle('connected', Boolean(currentUser));
  $('#auth-forms').hidden = Boolean(currentUser);
  $('#signed-in').hidden = !currentUser;
  $('#user-label').textContent = currentUser?.user_metadata?.display_name || currentUser?.email || '';
  if (!currentUser && isSupabaseConfigured) $('#game-message').textContent = '';
}

$('#auth-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isSupabaseConfigured) return setMessage('#auth-message', 'Add your Supabase URL and anon key to .env.local, then restart the dev server.', 'error');
  const email = $('#email').value.trim();
  const password = $('#password').value;
  const displayName = $('#display-name').value.trim();
  const button = $('#submit-auth');
  button.disabled = true;
  setMessage('#auth-message', authMode === 'signin' ? 'Signing in…' : 'Creating account…');
  const result = authMode === 'signin'
    ? await supabase.auth.signInWithPassword({ email, password })
    : await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName || email.split('@')[0] } } });
  button.disabled = false;
  if (result.error) return setMessage('#auth-message', result.error.message, 'error');
  if (authMode === 'signup' && !result.data.session) setMessage('#auth-message', 'Check your email to confirm your account, then sign in.', 'success');
  else { setMessage('#auth-message', 'You’re signed in. Have fun!', 'success'); updateAuthUI(result.data.user); }
});

$('#toggle-auth').addEventListener('click', () => {
  authMode = authMode === 'signin' ? 'signup' : 'signin';
  $('#submit-auth').textContent = authMode === 'signin' ? 'Sign in' : 'Create account';
  $('#toggle-auth').textContent = authMode === 'signin' ? 'Create account' : 'I have an account';
  $('#display-name').required = authMode === 'signup';
  setMessage('#auth-message', '');
});

$('#sign-out').addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();
  if (error) setMessage('#auth-message', error.message, 'error');
  else updateAuthUI(null);
});

$('#start-button').addEventListener('click', startGame);
$('#restart-button').addEventListener('click', () => { resetGame(); if (user || !isSupabaseConfigured) startGame(); });
$('#refresh-board').addEventListener('click', loadLeaderboard);
window.addEventListener('keydown', handleKey);

if (!isSupabaseConfigured) {
  setMessage('#auth-message', 'Setup needed: add Supabase keys in .env.local. See README.md.', 'error');
  $('#session-status').textContent = 'Setup needed';
} else {
  supabase.auth.getSession().then(({ data }) => updateAuthUI(data.session?.user || null));
  supabase.auth.onAuthStateChange((_event, session) => updateAuthUI(session?.user || null));
}

resetGame();
loadLeaderboard();
