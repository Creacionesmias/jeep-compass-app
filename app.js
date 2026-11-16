import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  KM_TO_MI,
  INITIAL_MAINTENANCE_ITEMS,
  TOOL_CATEGORIES,
  DIAGNOSTIC_ROUTINES
} from './data.js';

// 👇 PEGA AQUÍ TUS 2 DATOS DE SUPABASE (entre las comillas)
const SUPABASE_URL = 'https://vuybqdjodwxmpdazxewz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EKKmbc2N4J18nJk6SkYjbg_Yugve2lh';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null;
let state = getDefaultState();
let activeTab = 'maintenance';
let activeToolFilter = 'Todos';
let expandedGuides = new Set();

function getDefaultState() {
  return {
    odometerKm: 85000,
    unit: 'km',
    maintenance: structuredClone(INITIAL_MAINTENANCE_ITEMS),
    checkedDiagnostics: [],
    diagnosticReports: [],
    history: []
  };
}

function setSyncStatus(status) {
  const badge = document.getElementById('sync-status');
  if (!badge) return;
  if (status === 'saving') {
    badge.textContent = '⏳ Guardando en nube...';
    badge.className = 'px-2.5 py-0.5 text-xs font-semibold rounded bg-amber-500/15 text-amber-400 border border-amber-500/30';
  } else if (status === 'error') {
    badge.textContent = '⚠️ Error de conexión';
    badge.className = 'px-2.5 py-0.5 text-xs font-semibold rounded bg-rose-500/15 text-rose-400 border border-rose-500/30';
  } else {
    badge.textContent = '☁️ Sincronizado';
    badge.className = 'px-2.5 py-0.5 text-xs font-semibold rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  }
}

async function loadCloudState() {
  if (!currentUser) return;
  setSyncStatus('saving');

  const { data, error } = await supabase
    .from('compass_garage')
    .select('app_state')
    .eq('user_id', currentUser.id)
    .maybeSingle();

  if (error) {
    console.error('Error cargando desde Supabase:', error);
    setSyncStatus('error');
    return;
  }

  if (data && data.app_state) {
    const parsed = data.app_state;
    state = {
      odometerKm: Number(parsed.odometerKm) || 85000,
      unit: parsed.unit === 'mi' ? 'mi' : 'km',
      maintenance: Array.isArray(parsed.maintenance) ? parsed.maintenance : structuredClone(INITIAL_MAINTENANCE_ITEMS),
      checkedDiagnostics: Array.isArray(parsed.checkedDiagnostics) ? parsed.checkedDiagnostics : [],
      diagnosticReports: Array.isArray(parsed.diagnosticReports) ? parsed.diagnosticReports : [],
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
    setSyncStatus('ok');
  } else {
    // Primera vez del usuario: inicializa su fila en la nube
    state = getDefaultState();
    await saveState();
  }
}

async function saveState() {
  if (!currentUser) return;
  setSyncStatus('saving');

  const { error } = await supabase
    .from('compass_garage')
    .upsert({
      user_id: currentUser.id,
      app_state: state,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error guardando en Supabase:', error);
    setSyncStatus('error');
  } else {
    setSyncStatus('ok');
  }
}

// Utilidades de conversión de unidades
function formatDistance(kmValue) {
  const val = state.unit === 'mi' ? Math.round(kmValue * KM_TO_MI) : Math.round(kmValue);
  return `${val.toLocaleString('es-ES')} ${state.unit}`;
}

function toDisplayUnit(kmValue) {
  return state.unit === 'mi' ? Math.round(kmValue * KM_TO_MI) : Math.round(kmValue);
}

function fromDisplayUnit(displayValue) {
  return state.unit === 'mi' ? Math.round(displayValue / KM_TO_MI) : Math.round(displayValue);
}

// Renderizado Principal
function renderAll() {
  renderHeaderControls();
  renderMaintenance();
  renderToolFilters();
  renderDiagnostics();
  renderDiagnosticReports();
  renderHistory();
}

function renderHeaderControls() {
  const odoInput = document.getElementById('odometer-input');
  const odoLabel = document.getElementById('odometer-unit-label');
  const btnKm = document.getElementById('btn-unit-km');
  const btnMi = document.getElementById('btn-unit-mi');

  odoInput.value = toDisplayUnit(state.odometerKm);
  odoLabel.textContent = state.unit;

  if (state.unit === 'km') {
    btnKm.className = 'px-3 py-1.5 text-xs font-bold rounded-md bg-amber-500 text-zinc-950 transition';
    btnMi.className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-zinc-400 hover:text-white transition';
  } else {
    btnMi.className = 'px-3 py-1.5 text-xs font-bold rounded-md bg-amber-500 text-zinc-950 transition';
    btnKm.className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-zinc-400 hover:text-white transition';
  }
}

function renderMaintenance() {
  const grid = document.getElementById('maintenance-grid');
  let okCount = 0;
  let dueSoonCount = 0;
  let overdueCount = 0;

  grid.innerHTML = state.maintenance.map(item => {
    const nextDueKm = item.lastDoneKm + item.intervalKm;
    const remainingKm = nextDueKm - state.odometerKm;
    const usedKm = Math.max(0, state.odometerKm - item.lastDoneKm);
    const pctUsed = Math.min(100, Math.round((usedKm / item.intervalKm) * 100));
    const pctLifeLeft = Math.max(0, 100 - pctUsed);

    let statusBadge = '';
    let barColor = 'bg-emerald-500';

    if (remainingKm < 0) {
      overdueCount++;
      barColor = 'bg-rose-500';
      statusBadge = `<span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">Vencido (${formatDistance(Math.abs(remainingKm))})</span>`;
    } else if (remainingKm <= 1500) {
      dueSoonCount++;
      barColor = 'bg-amber-500';
      statusBadge = `<span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">Próximo (${formatDistance(remainingKm)})</span>`;
    } else {
      okCount++;
      statusBadge = `<span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Al día (${formatDistance(remainingKm)})</span>`;
    }

    return `
      <article class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div class="space-y-2">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-bold text-white text-base">${item.name}</h3>
            ${statusBadge}
          </div>
          <p class="text-xs text-zinc-400 leading-relaxed">${item.spec}</p>
        </div>

        <div class="space-y-3">
          <div class="grid grid-cols-3 gap-2 text-xs bg-zinc-950/70 p-2.5 rounded-lg border border-zinc-800/80">
            <div>
              <span class="text-zinc-500 block">Intervalo</span>
              <span class="font-semibold text-zinc-200">${formatDistance(item.intervalKm)}</span>
            </div>
            <div>
              <span class="text-zinc-500 block">Último</span>
              <span class="font-semibold text-zinc-200">${formatDistance(item.lastDoneKm)}</span>
            </div>
            <div>
              <span class="text-zinc-500 block">Próximo</span>
              <span class="font-semibold text-amber-400">${formatDistance(nextDueKm)}</span>
            </div>
          </div>

          <div>
            <div class="flex justify-between text-xs text-zinc-400 mb-1">
              <span>Vida útil restante</span>
              <span class="font-semibold">${pctLifeLeft}%</span>
            </div>
            <div class="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div class="${barColor} h-full transition-all duration-300" style="width: ${pctLifeLeft}%"></div>
            </div>
          </div>

          <button
            data-action="open-service-modal"
            data-id="${item.id}"
            class="w-full py-2 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-amber-400 font-semibold text-xs border border-zinc-700 hover:border-amber-500 transition"
          >
            Registrar Servicio Realizado
          </button>
        </div>
      </article>
    `;
  }).join('');

  document.getElementById('stat-ok').textContent = okCount;
  document.getElementById('stat-due-soon').textContent = dueSoonCount;
  document.getElementById('stat-overdue').textContent = overdueCount;
}

function renderToolFilters() {
  const container = document.getElementById('tool-filters');
  container.innerHTML = TOOL_CATEGORIES.map(tool => {
    const count = tool === 'Todos'
      ? DIAGNOSTIC_ROUTINES.length
      : DIAGNOSTIC_ROUTINES.filter(r => r.tool === tool).length;

    const isActive = activeToolFilter === tool;
    const classes = isActive
      ? 'bg-amber-500 text-zinc-950 font-bold border-amber-500'
      : 'bg-zinc-950 text-zinc-300 hover:border-zinc-600 border-zinc-800';

    return `
      <button
        data-action="filter-tool"
        data-tool="${tool}"
        class="px-3 py-1.5 rounded-lg text-xs border transition ${classes}"
      >
        ${tool} (${count})
      </button>
    `;
  }).join('');
}

function renderDiagnostics() {
  const grid = document.getElementById('diagnostics-grid');
  const filtered = activeToolFilter === 'Todos'
    ? DIAGNOSTIC_ROUTINES
    : DIAGNOSTIC_ROUTINES.filter(r => r.tool === activeToolFilter);

  grid.innerHTML = filtered.map(routine => {
    const isChecked = state.checkedDiagnostics.includes(routine.id);
    const isExpanded = expandedGuides.has(routine.id);

    const stepsHtml = routine.steps.map((step, idx) => `
      <li class="flex gap-2 text-xs text-zinc-300">
        <span class="font-bold text-amber-400 shrink-0">${idx + 1}.</span>
        <span>${step}</span>
      </li>
    `).join('');

    return `
      <article class="bg-zinc-900 border ${isChecked ? 'border-emerald-500/40' : 'border-zinc-800'} rounded-xl p-4 space-y-3 transition">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1">
            <span class="inline-block px-2 py-0.5 text-[11px] font-semibold rounded bg-zinc-800 text-amber-400 border border-zinc-700">
              ${routine.tool}
            </span>
            <h3 class="font-bold text-sm text-white ${isChecked ? 'line-through text-zinc-400' : ''}">
              ${routine.title}
            </h3>
            <p class="text-xs text-zinc-500">Frecuencia: ${routine.frequency}</p>
          </div>

          <button
            data-action="toggle-check"
            data-id="${routine.id}"
            title="Marcar prueba realizada"
            class="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition ${
              isChecked
                ? 'bg-emerald-500 border-emerald-500 text-zinc-950 font-bold'
                : 'bg-zinc-950 border-zinc-700 text-zinc-500 hover:border-amber-500'
            }"
          >
            ✓
          </button>
        </div>

        <button
          data-action="toggle-guide"
          data-id="${routine.id}"
          class="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
        >
          <span>${isExpanded ? 'Ocultar guía ▲' : 'Ver guía paso a paso ▼'}</span>
        </button>

        <div class="guide-drawer ${isExpanded ? 'open' : ''}">
          <div class="guide-drawer-inner">
            <div class="pt-2 border-t border-zinc-800 space-y-2.5">
              <ol class="space-y-1.5">
                ${stepsHtml}
              </ol>
              <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300">
                ${routine.note}
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderDiagnosticReports() {
  const list = document.getElementById('diagnostic-reports-list');
  if (state.diagnosticReports.length === 0) {
    list.innerHTML = `<p class="text-xs text-zinc-500">Aún no hay reportes técnicos guardados en la bitácora.</p>`;
    return;
  }

  list.innerHTML = state.diagnosticReports.map(rep => `
    <div class="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-start justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold text-amber-400">${rep.tool}</span>
          <span class="text-xs text-zinc-500">• ${rep.date} • ${formatDistance(rep.odometerKm)}</span>
        </div>
        <p class="text-xs text-zinc-200">${rep.notes}</p>
      </div>
      <button
        data-action="delete-report"
        data-id="${rep.id}"
        class="text-xs text-rose-400 hover:text-rose-300 shrink-0"
      >
        Eliminar
      </button>
    </div>
  `).join('');
}

function renderHistory() {
  const list = document.getElementById('history-list');
  const totalCostEl = document.getElementById('history-total-cost');

  const totalCost = state.history.reduce((acc, entry) => acc + Number(entry.cost || 0), 0);
  totalCostEl.textContent = `$${totalCost.toFixed(2)}`;

  if (state.history.length === 0) {
    list.innerHTML = `
      <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center text-sm text-zinc-400">
        No hay servicios registrados todavía. Usa el botón "Registrar Servicio Realizado" en el Plan Preventivo.
      </div>
    `;
    return;
  }

  list.innerHTML = state.history.map(entry => `
    <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <h4 class="font-bold text-sm text-white">${entry.serviceName}</h4>
          <span class="px-2 py-0.5 text-xs rounded bg-zinc-800 text-amber-400 font-semibold">
            ${formatDistance(entry.odometerKm)}
          </span>
        </div>
        <p class="text-xs text-zinc-400">Fecha: ${entry.date}${entry.notes ? ` • ${entry.notes}` : ''}</p>
      </div>
      <div class="flex items-center gap-4 self-end sm:self-center">
        <span class="font-bold text-sm text-emerald-400">$${Number(entry.cost).toFixed(2)}</span>
        <button
          data-action="delete-history"
          data-id="${entry.id}"
          class="text-xs text-rose-400 hover:text-rose-300"
        >
          Borrar
        </button>
      </div>
    </div>
  `).join('');
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.add('hidden'));
  document.getElementById(`tab-${tabName}`).classList.remove('hidden');

  document.querySelectorAll('.tab-btn').forEach(btn => {
    const isSelected = btn.dataset.tab === tabName;
    btn.className = isSelected
      ? 'tab-btn px-4 py-2 rounded-lg text-sm font-bold bg-amber-500 text-zinc-950 transition'
      : 'tab-btn px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800 transition';
  });
}

function openServiceModal(serviceId) {
  const item = state.maintenance.find(m => m.id === serviceId);
  if (!item) return;

  document.getElementById('modal-service-id').value = item.id;
  document.getElementById('modal-service-title').textContent = item.name;
  document.getElementById('modal-service-odo').value = toDisplayUnit(state.odometerKm);
  document.getElementById('modal-service-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('modal-service-cost').value = '0';
  document.getElementById('modal-service-notes').value = '';

  const modal = document.getElementById('service-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeServiceModal() {
  const modal = document.getElementById('service-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Control de Sesión (Login / Logout)
async function handleAuthSession(session) {
  const authScreen = document.getElementById('auth-screen');
  const appContainer = document.getElementById('app-container');

  if (session && session.user) {
    currentUser = session.user;
    authScreen.classList.add('hidden');
    appContainer.classList.remove('hidden');
    await loadCloudState();
    switchTab(activeTab);
    renderAll();
  } else {
    currentUser = null;
    appContainer.classList.add('hidden');
    authScreen.classList.remove('hidden');
  }
}

function bindEvents() {
  // Login Form
  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    const submitBtn = document.getElementById('btn-login-submit');

    errorEl.classList.add('hidden');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Verificando...';

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    submitBtn.disabled = false;
    submitBtn.textContent = 'Entrar al Garaje';

    if (error) {
      errorEl.textContent = 'Correo o contraseña incorrectos. Verifica tus datos en Supabase.';
      errorEl.classList.remove('hidden');
    }
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', async () => {
    await supabase.auth.signOut();
  });

  // Odómetro y Unidades
  document.getElementById('odometer-input').addEventListener('change', async e => {
    const val = Number(e.target.value);
    if (!Number.isNaN(val) && val >= 0) {
      state.odometerKm = fromDisplayUnit(val);
      renderAll();
      await saveState();
    }
  });

  document.getElementById('btn-unit-km').addEventListener('click', async () => {
    state.unit = 'km';
    renderAll();
    await saveState();
  });

  document.getElementById('btn-unit-mi').addEventListener('click', async () => {
    state.unit = 'mi';
    renderAll();
    await saveState();
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Delegación global de acciones
  document.body.addEventListener('click', async e => {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const { action, id, tool } = target.dataset;

    if (action === 'open-service-modal') {
      openServiceModal(id);
    } else if (action === 'filter-tool') {
      activeToolFilter = tool;
      renderToolFilters();
      renderDiagnostics();
    } else if (action === 'toggle-check') {
      if (state.checkedDiagnostics.includes(id)) {
        state.checkedDiagnostics = state.checkedDiagnostics.filter(item => item !== id);
      } else {
        state.checkedDiagnostics.push(id);
      }
      renderDiagnostics();
      await saveState();
    } else if (action === 'toggle-guide') {
      if (expandedGuides.has(id)) {
        expandedGuides.delete(id);
      } else {
        expandedGuides.add(id);
      }
      renderDiagnostics();
    } else if (action === 'delete-report') {
      state.diagnosticReports = state.diagnosticReports.filter(r => r.id !== id);
      renderDiagnosticReports();
      await saveState();
    } else if (action === 'delete-history') {
      state.history = state.history.filter(h => h.id !== id);
      renderHistory();
      await saveState();
    }
  });

  document.getElementById('btn-reset-checks').addEventListener('click', async () => {
    state.checkedDiagnostics = [];
    renderDiagnostics();
    await saveState();
  });

  // Bitácora Técnica
  document.getElementById('report-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('diagnostic-report-form').addEventListener('submit', async e => {
    e.preventDefault();
    const tool = document.getElementById('report-tool').value;
    const date = document.getElementById('report-date').value;
    const notes = document.getElementById('report-notes').value.trim();
    if (!notes) return;

    state.diagnosticReports.unshift({
      id: `rep-${Date.now()}`,
      tool,
      date,
      odometerKm: state.odometerKm,
      notes
    });
    document.getElementById('report-notes').value = '';
    renderDiagnosticReports();
    await saveState();
  });

  // Modal de Servicio
  document.getElementById('btn-close-modal').addEventListener('click', closeServiceModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeServiceModal);
  document.getElementById('service-form').addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('modal-service-id').value;
    const displayOdo = Number(document.getElementById('modal-service-odo').value);
    const date = document.getElementById('modal-service-date').value;
    const cost = Number(document.getElementById('modal-service-cost').value) || 0;
    const notes = document.getElementById('modal-service-notes').value.trim();

    const serviceKm = fromDisplayUnit(displayOdo);
    const item = state.maintenance.find(m => m.id === id);
    if (!item) return;

    item.lastDoneKm = serviceKm;
    if (serviceKm > state.odometerKm) {
      state.odometerKm = serviceKm;
    }

    state.history.unshift({
      id: `hist-${Date.now()}`,
      serviceId: item.id,
      serviceName: item.name,
      odometerKm: serviceKm,
      date,
      cost,
      notes
    });

    closeServiceModal();
    renderAll();
    await saveState();
  });

  // Exportar e Importar JSON
  document.getElementById('btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jeep-compass-2016-respaldo-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('input-import-json').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (imported && typeof imported.odometerKm === 'number' && Array.isArray(imported.maintenance)) {
          state = imported;
          renderAll();
          await saveState();
        }
      } catch (err) {
        console.error('Archivo JSON inválido:', err);
      }
    };
    reader.readAsText(file);
  });
}

// Inicialización y escucha de sesión en tiempo real
bindEvents();

supabase.auth.getSession().then(({ data: { session } }) => {
  handleAuthSession(session);
});

supabase.auth.onAuthStateChange((_event, session) => {
  handleAuthSession(session);
});