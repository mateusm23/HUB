/* hub.js — shared utilities for HUB */

const HUB_BASE_URL        = 'https://mateusm23.github.io/HUB';
const COUNTAPI_NAMESPACE  = 'mateusm23hub';   // sem hífens — namespace do CountAPI
const LS_DATA_KEY         = 'hub_data';
const LS_LOGS_KEY         = 'hub_logs';

// ── Date helpers ──────────────────────────────────────────────────────────────

function todayKey() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, ''); // "20260515"
}

function dateToKey(dateStr) {
  return dateStr.replace(/-/g, '');
}

/** Returns array of ISO date strings for the last `days` days, oldest first */
function getDateRange(days) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

function formatDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function isWithinDays(ts, days) {
  if (!ts) return false;
  return (Date.now() - new Date(ts).getTime()) / 86400000 <= days;
}

function isToday(ts) {
  if (!ts) return false;
  return new Date(ts).toDateString() === new Date().toDateString();
}

// ── CountAPI ──────────────────────────────────────────────────────────────────

/** Registra 1 hit no total geral da ferramenta */
async function countAPI_hit(toolId) {
  try {
    const r = await fetch(`https://api.countapi.xyz/hit/${COUNTAPI_NAMESPACE}/${toolId}`);
    return (await r.json()).value || 0;
  } catch (_) { return 0; }
}

/** Registra 1 hit no contador DIÁRIO da ferramenta */
async function countAPI_hitDay(toolId) {
  const key = `${toolId}-${todayKey()}`;
  try {
    const r = await fetch(`https://api.countapi.xyz/hit/${COUNTAPI_NAMESPACE}/${key}`);
    return (await r.json()).value || 0;
  } catch (_) { return 0; }
}

/** Busca contagem total de uma ferramenta */
async function countAPI_get(toolId) {
  try {
    const r = await fetch(`https://api.countapi.xyz/get/${COUNTAPI_NAMESPACE}/${toolId}`);
    return (await r.json()).value || 0;
  } catch (_) { return 0; }
}

/** Busca contagem de um dia específico (dateStr = "2026-05-15") */
async function countAPI_getDay(toolId, dateStr) {
  const key = `${toolId}-${dateToKey(dateStr)}`;
  try {
    const r = await fetch(`https://api.countapi.xyz/get/${COUNTAPI_NAMESPACE}/${key}`);
    return (await r.json()).value || 0;
  } catch (_) { return 0; }
}

/**
 * Busca contagem por dia dos últimos `days` dias para uma lista de toolIds.
 * Retorna: [{ date: "2026-05-15", total: 12 }, ...]
 */
async function countAPI_getDailyTotals(toolIds, days = 7) {
  const dates = getDateRange(days);
  return Promise.all(
    dates.map(async date => {
      const counts = await Promise.all(
        toolIds.map(id => countAPI_getDay(id, date))
      );
      return { date, total: counts.reduce((a, b) => a + b, 0) };
    })
  );
}

// ── LocalStorage ──────────────────────────────────────────────────────────────

function getHubData() {
  try { return JSON.parse(localStorage.getItem(LS_DATA_KEY)) || null; }
  catch (_) { return null; }
}

function saveHubData(data) {
  localStorage.setItem(LS_DATA_KEY, JSON.stringify(data));
}

function getLogs() {
  try { return JSON.parse(localStorage.getItem(LS_LOGS_KEY)) || []; }
  catch (_) { return []; }
}

function saveLogs(logs) {
  localStorage.setItem(LS_LOGS_KEY, JSON.stringify(logs));
}

/**
 * Agrega logs do localStorage por dia (últimos `days` dias).
 * Usado como fonte imediata antes dos dados do CountAPI chegarem.
 * Retorna: [{ date: "2026-05-15", total: 3 }, ...]
 */
function getLocalDailyTotals(days = 7) {
  const logs  = getLogs();
  const dates = getDateRange(days);
  return dates.map(date => ({
    date,
    total: logs.filter(l => l.timestamp && l.timestamp.startsWith(date)).length
  }));
}

// ── Access tracking ───────────────────────────────────────────────────────────

/**
 * Registra acesso: hit no CountAPI (total + diário) e log no localStorage.
 * Chamado pelo index.html (portal) ao abrir ferramenta, e pelo tracker.js nos repos filhos.
 */
async function registrarAcesso(ferramentaId, token) {
  // Fire-and-forget — não bloqueia navegação
  countAPI_hit(ferramentaId).catch(() => {});
  countAPI_hitDay(ferramentaId).catch(() => {});

  const logs = getLogs();
  logs.unshift({
    ferramenta: ferramentaId,
    token:      token || '',
    timestamp:  new Date().toISOString(),
    referrer:   document.referrer || ''
  });
  saveLogs(logs.slice(0, 1000));
}

// ── Export ────────────────────────────────────────────────────────────────────

function exportJSON(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: 'ferramentas.json' }).click();
  URL.revokeObjectURL(url);
}

// ── Clipboard ─────────────────────────────────────────────────────────────────

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  document.querySelector('.hub-toast')?.remove();
  const t = document.createElement('div');
  t.className = `hub-toast hub-toast--${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('hub-toast--show'));
  setTimeout(() => { t.classList.remove('hub-toast--show'); setTimeout(() => t.remove(), 300); }, 3000);
}
