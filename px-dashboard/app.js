/* ============================================================
   Provider Experience Dashboard — app.js
   Persistent local storage for NPS data, anecdotes, roadmap
   ============================================================ */

// ── Storage Keys ──
const STORAGE = {
  NPS_DATA: 'px_nps_data',
  TIERS: 'px_provider_tiers',
  ANECDOTES: 'px_anecdotes',
  ROADMAP: 'px_roadmap'
};

// ── State ──
let npsData = JSON.parse(localStorage.getItem(STORAGE.NPS_DATA) || '{}');
let providerTiers = JSON.parse(localStorage.getItem(STORAGE.TIERS) || '{}');
let anecdotes = JSON.parse(localStorage.getItem(STORAGE.ANECDOTES) || '[]');
let roadmapItems = JSON.parse(localStorage.getItem(STORAGE.ROADMAP) || '[]');
let npsChartInstances = {};

// ── Helpers ──
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const $ = id => document.getElementById(id);
const qsa = sel => document.querySelectorAll(sel);

// ── CSV Parser ──
function parseCSVProper(text) {
  const rows = [];
  let i = 0;
  while (i < text.length) {
    const row = [];
    while (i < text.length) {
      let val = '';
      if (text[i] === '"') {
        i++;
        while (i < text.length) {
          if (text[i] === '"') {
            if (text[i + 1] === '"') { val += '"'; i += 2; }
            else { i++; break; }
          } else { val += text[i]; i++; }
        }
        while (i < text.length && text[i] !== ',' && text[i] !== '\n' && text[i] !== '\r') i++;
      } else {
        while (i < text.length && text[i] !== ',' && text[i] !== '\n' && text[i] !== '\r') {
          val += text[i]; i++;
        }
      }
      row.push(val.trim());
      if (i < text.length && text[i] === ',') { i++; }
      else break;
    }
    if (text[i] === '\r') i++;
    if (text[i] === '\n') i++;
    if (row.length > 1 || (row.length === 1 && row[0])) rows.push(row);
  }
  return rows;
}

function parseNPSRows(csvRows) {
  if (csvRows.length < 4) return [];
  const results = [];
  for (let r = 3; r < csvRows.length; r++) {
    const row = csvRows[r];
    if (!row || row.length < 10) continue;
    const score = parseInt(row[19]);
    if (isNaN(score)) continue;
    results.push({
      date: (row[0] || '').trim(),
      organization: (row[17] || '').trim(),
      npsGroup: (row[18] || '').trim(),
      score, finished: (row[6] || '').toUpperCase() === 'TRUE',
      improvements: {
        'Onboarding process': parseInt(row[20]) || 0,
        'Payment collection': parseInt(row[21]) || 0,
        'Order status management': parseInt(row[22]) || 0,
        'Communication with Amazon': parseInt(row[23]) || 0,
        'Service offering management': parseInt(row[24]) || 0,
        'Training & resources': parseInt(row[25]) || 0,
        'Communication with sellers': parseInt(row[26]) || 0,
        'Service pricing management': parseInt(row[27]) || 0
      },
      onboardingChallenge: (row[28] || '').trim(),
      onboardingDetail: (row[30] || '').trim(),
      offerFlex: (row[31] || '').trim(),
      priceFlex: (row[32] || '').trim(),
      orderChallenge: (row[33] || '').trim(),
      sellerCommChallenge: (row[34] || '').trim(),
      amazonCommIssue: (row[35] || '').trim(),
      trainingWanted: (row[37] || '').trim(),
      likes: (row[39] || '').trim(),
      additionalFeedback: (row[41] || '').trim()
    });
  }
  return results;
}

// ── Tab Navigation & Init ──
document.addEventListener('DOMContentLoaded', () => {
  qsa('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      qsa('.tab-btn').forEach(b => b.classList.remove('active'));
      qsa('.tab-content').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      $('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  $('nps-view-mode').addEventListener('change', e => {
    qsa('#tab-nps .view-panel').forEach(p => p.classList.remove('active'));
    $('nps-' + e.target.value).classList.add('active');
  });

  $('comparison-chart-mode').addEventListener('change', () => renderComparisonChart());

  ['nps-quarter-filter', 'nps-provider-filter', 'nps-tier-filter'].forEach(id => {
    $(id).addEventListener('change', () => renderNPS());
  });

  ['Q1','Q2','Q3','Q4'].forEach(q => {
    $(q.toLowerCase() + '-file').addEventListener('change', e => handleFileUpload(q, e));
  });

  $('anecdote-form').addEventListener('submit', handleAnecdoteSubmit);
  $('anecdote-edit-form').addEventListener('submit', handleAnecdoteEdit);
  ['anec-filter-type','anec-filter-theme','anec-filter-provider','anec-filter-priority','anec-filter-status'].forEach(id => {
    $(id).addEventListener('change', () => renderAnecdotes());
  });
  $('roadmap-form').addEventListener('submit', handleRoadmapSubmit);

  renderNPS();
  renderAnecdotes();
  renderRoadmap();
  renderUploadStatus();
});

// ══════════════════════════════════════════════════════════════
// FILE UPLOAD & DATA PERSISTENCE
// ══════════════════════════════════════════════════════════════

function handleFileUpload(quarter, event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const parsed = parseNPSRows(parseCSVProper(e.target.result));
    if (!parsed.length) { alert('No valid NPS responses found. Check the Qualtrics CSV format.'); return; }
    npsData[quarter] = parsed;
    save(STORAGE.NPS_DATA, npsData);
    parsed.forEach(r => {
      if (r.organization && !providerTiers[r.organization]) providerTiers[r.organization] = 'Mainstream';
    });
    save(STORAGE.TIERS, providerTiers);
    renderUploadStatus();
    renderNPS();
  };
  reader.readAsText(file);
  event.target.value = '';
}

function enableReplace(quarter) { $(quarter.toLowerCase() + '-file').click(); }

function removeQuarter(quarter) {
  if (!confirm(`Remove ${quarter} data?`)) return;
  delete npsData[quarter];
  save(STORAGE.NPS_DATA, npsData);
  renderUploadStatus();
  renderNPS();
}

function renderUploadStatus() {
  ['Q1','Q2','Q3','Q4'].forEach(q => {
    const ql = q.toLowerCase(), data = npsData[q];
    const statusEl = $(ql + '-status'), btnEl = $(ql + '-btn');
    const editEl = $(ql + '-edit'), removeEl = $(ql + '-remove'), infoEl = $(ql + '-info');
    if (data && data.length) {
      statusEl.textContent = `${data.length} responses`; statusEl.classList.add('loaded');
      btnEl.classList.add('hidden'); editEl.classList.remove('hidden'); removeEl.classList.remove('hidden');
      infoEl.textContent = `Providers: ${[...new Set(data.map(d => d.organization))].filter(Boolean).join(', ')}`;
    } else {
      statusEl.textContent = 'No data'; statusEl.classList.remove('loaded');
      btnEl.classList.remove('hidden'); editEl.classList.add('hidden'); removeEl.classList.add('hidden');
      infoEl.textContent = '';
    }
  });
  const qFilter = $('nps-quarter-filter'), cv = qFilter.value;
  qFilter.innerHTML = '<option value="ALL">All Quarters</option>';
  ['Q1','Q2','Q3','Q4'].forEach(q => {
    if (npsData[q] && npsData[q].length) qFilter.innerHTML += `<option value="${q}">${q}</option>`;
  });
  qFilter.value = cv;
}

// ══════════════════════════════════════════════════════════════
// NPS CORE
// ══════════════════════════════════════════════════════════════

function getFilteredNPS() {
  const quarter = $('nps-quarter-filter').value;
  const provider = $('nps-provider-filter').value;
  const tier = $('nps-tier-filter').value;
  let all = [];
  if (quarter === 'ALL') {
    Object.entries(npsData).forEach(([q, arr]) => { if (arr) arr.forEach(r => all.push({ ...r, quarter: q })); });
  } else {
    (npsData[quarter] || []).forEach(r => all.push({ ...r, quarter }));
  }
  if (provider !== 'ALL') all = all.filter(r => r.organization === provider);
  if (tier !== 'ALL') all = all.filter(r => (providerTiers[r.organization] || 'Mainstream') === tier);
  return all;
}

function calcNPS(responses) {
  if (!responses.length) return { score: null, promoters: 0, passives: 0, detractors: 0, total: 0, pPct: 0, paPct: 0, dPct: 0 };
  let promoters = 0, passives = 0, detractors = 0;
  responses.forEach(r => { if (r.score >= 9) promoters++; else if (r.score >= 7) passives++; else detractors++; });
  const total = responses.length;
  return { score: Math.round((promoters/total)*100 - (detractors/total)*100), promoters, passives, detractors, total,
    pPct: (promoters/total)*100, paPct: (passives/total)*100, dPct: (detractors/total)*100 };
}

function renderNPS() {
  const filtered = getFilteredNPS();
  const nps = calcNPS(filtered);

  // Provider filter
  const provFilter = $('nps-provider-filter'), cp = provFilter.value;
  const allProviders = new Set();
  Object.values(npsData).forEach(arr => { if (arr) arr.forEach(r => { if (r.organization) allProviders.add(r.organization); }); });
  provFilter.innerHTML = '<option value="ALL">All Providers</option>';
  [...allProviders].sort().forEach(p => { provFilter.innerHTML += `<option value="${p}">${p}</option>`; });
  provFilter.value = cp;

  // Hero strip
  const scoreEl = $('nps-score-value');
  if (nps.score !== null) {
    scoreEl.textContent = (nps.score >= 0 ? '+' : '') + nps.score;
    scoreEl.className = 'nps-score-value ' + (nps.score >= 10 ? 'positive' : 'negative');
  } else {
    scoreEl.textContent = '—'; scoreEl.className = 'nps-score-value neutral';
  }
  $('promoter-count').textContent = nps.promoters;
  $('passive-count').textContent = nps.passives;
  $('detractor-count').textContent = nps.detractors;
  $('promoter-pct').textContent = nps.pPct.toFixed(1) + '%';
  $('passive-pct').textContent = nps.paPct.toFixed(1) + '%';
  $('detractor-pct').textContent = nps.dPct.toFixed(1) + '%';
  $('response-total').textContent = nps.total;

  renderPieChart(nps);
  renderKPIStrip(filtered, nps);
  renderComparisonChart();
  renderProviderTrendTable();
  renderImprovementChart(filtered);
  renderResponsesTable(filtered);

  const quarters = Object.keys(npsData).filter(q => npsData[q] && npsData[q].length).sort();
  if (quarters.length) $('current-period-badge').textContent = quarters[quarters.length - 1] + ' 2026';
}

// ══════════════════════════════════════════════════════════════
// CHARTS
// ══════════════════════════════════════════════════════════════

function destroyChart(name) {
  if (npsChartInstances[name]) { npsChartInstances[name].destroy(); delete npsChartInstances[name]; }
}

function renderPieChart(nps) {
  destroyChart('pie');
  const ctx = $('nps-pie-chart').getContext('2d');
  if (nps.total === 0) {
    ctx.clearRect(0, 0, 320, 320);
    ctx.fillStyle = '#6b7785'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('No data — upload NPS results below', 160, 160);
    return;
  }
  npsChartInstances.pie = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Promoters (9-10)', 'Passives (7-8)', 'Detractors (1-6)'],
      datasets: [{ data: [nps.promoters, nps.passives, nps.detractors],
        backgroundColor: ['#1aab6b', '#f0a030', '#e74c3c'], borderWidth: 2, borderColor: '#2a3548' }]
    },
    options: {
      responsive: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      },
      cutout: '50%'
    },
    plugins: [{
      id: 'pieLabels',
      afterDraw(chart) {
        const { ctx: c, data } = chart;
        const meta = chart.getDatasetMeta(0);
        const labels = ['Promoters', 'Passives', 'Detractors'];
        const colors = ['#fff', '#fff', '#fff'];
        meta.data.forEach((arc, i) => {
          if (data.datasets[0].data[i] === 0) return;
          const { x, y } = arc.tooltipPosition();
          const pct = ((data.datasets[0].data[i] / nps.total) * 100).toFixed(0) + '%';
          c.save();
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = 'bold 13px sans-serif'; c.fillStyle = colors[i];
          c.fillText(labels[i], x, y - 8);
          c.font = '11px sans-serif';
          c.fillText(pct, x, y + 8);
          c.restore();
        });
      }
    }]
  });
}

function renderKPIStrip() {
  // Removed — response count is in the hero strip
}

// ── Comparison Chart (stacked bar or trend line) ──
function getQuarterData() {
  const quarters = ['Q1','Q2','Q3','Q4'].filter(q => npsData[q] && npsData[q].length);
  const provider = $('nps-provider-filter').value;
  const tier = $('nps-tier-filter').value;
  return quarters.map(q => {
    let data = npsData[q];
    if (provider !== 'ALL') data = data.filter(r => r.organization === provider);
    if (tier !== 'ALL') data = data.filter(r => (providerTiers[r.organization] || 'Mainstream') === tier);
    return { quarter: q, ...calcNPS(data) };
  });
}

function renderComparisonChart() {
  const mode = $('comparison-chart-mode').value;
  const qData = getQuarterData();
  destroyChart('trend');
  ['mini-promoter','mini-detractor','mini-passive','mini-responses'].forEach(id => destroyChart(id));

  if (mode === 'trend') {
    $('mini-trend-section').classList.remove('hidden');
    renderTrendLine(qData);
    renderMiniCharts(qData);
  } else {
    $('mini-trend-section').classList.add('hidden');
    renderStackedBar(qData);
  }
}

function renderStackedBar(qData) {
  const ctx = $('nps-trend-chart').getContext('2d');
  const allQuarters = ['Q1','Q2','Q3','Q4'];
  // Map qData by quarter for lookup
  const qMap = {};
  qData.forEach(d => { qMap[d.quarter] = d; });
  // Build datasets with null for missing quarters
  const pData = allQuarters.map(q => qMap[q] ? qMap[q].pPct : null);
  const paData = allQuarters.map(q => qMap[q] ? qMap[q].paPct : null);
  const dData = allQuarters.map(q => qMap[q] ? qMap[q].dPct : null);

  npsChartInstances.trend = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: allQuarters,
      datasets: [
        { label: 'Promoters %', data: pData, backgroundColor: '#1aab6b', borderRadius: { topLeft: 4, topRight: 4 } },
        { label: 'Passives %', data: paData, backgroundColor: '#f0a030' },
        { label: 'Detractors %', data: dData, backgroundColor: '#e74c3c', borderRadius: { bottomLeft: 4, bottomRight: 4 } }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { font: { size: 11 }, color: '#a2aab3' } },
        tooltip: {
          callbacks: {
            afterBody: function(ctx) {
              const q = allQuarters[ctx[0].dataIndex];
              const d = qMap[q];
              if (!d) return '';
              return `\nNPS Score: ${d.score >= 0 ? '+' : ''}${d.score}\nTotal: ${d.total} responses`;
            }
          }
        }
      },
      scales: {
        x: { stacked: true, ticks: { color: '#a2aab3' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { stacked: true, max: 100, ticks: { color: '#a2aab3', callback: v => v + '%' }, grid: { color: 'rgba(255,255,255,0.05)' },
          title: { display: true, text: 'Percentage', color: '#6b7785' } }
      }
    },
    plugins: [{
      id: 'npsScoreLabel',
      afterDatasetsDraw(chart) {
        const { ctx: c, scales: { x, y } } = chart;
        allQuarters.forEach((q, i) => {
          const xPos = x.getPixelForValue(i);
          const d = qMap[q];
          c.save(); c.textAlign = 'center';
          if (d) {
            c.font = 'bold 13px sans-serif';
            c.fillStyle = d.score >= 10 ? '#1aab6b' : '#e74c3c';
            c.fillText(`NPS: ${d.score >= 0 ? '+' : ''}${d.score}`, xPos, 28);
          } else {
            const yCenter = (y.top + y.bottom) / 2;
            c.font = '12px sans-serif'; c.fillStyle = '#6b7785';
            c.fillText('No data uploaded', xPos, yCenter);
          }
          c.restore();
        });
      }
    }]
  });
}

function renderTrendLine(qData) {
  const ctx = $('nps-trend-chart').getContext('2d');
  const allQuarters = ['Q1','Q2','Q3','Q4'];
  const qMap = {}; qData.forEach(d => { qMap[d.quarter] = d; });
  const scores = allQuarters.map(q => qMap[q] ? qMap[q].score : null);
  npsChartInstances.trend = new Chart(ctx, {
    type: 'line',
    data: {
      labels: allQuarters,
      datasets: [{
        label: 'NPS Score', data: scores,
        borderColor: '#ff9900', backgroundColor: 'rgba(255,153,0,0.1)', borderWidth: 3,
        pointRadius: 7, pointBackgroundColor: '#ff9900', pointBorderColor: '#232f3e', pointBorderWidth: 2,
        tension: 0.3, fill: true, spanGaps: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#a2aab3' } },
        annotation: { annotations: { goal: { type: 'line', yMin: 10, yMax: 10, borderColor: '#1aab6b', borderWidth: 2, borderDash: [6,4],
          label: { display: true, content: 'Goal: +10', position: 'end', color: '#1aab6b', font: { size: 11 } } } } }
      },
      scales: {
        x: { ticks: { color: '#a2aab3' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { min: -100, max: 100, ticks: { color: '#a2aab3' }, grid: { color: 'rgba(255,255,255,0.05)' },
          title: { display: true, text: 'NPS Score', color: '#6b7785' } }
      }
    }
  });
}

function renderMiniCharts(qData) {
  if (qData.length < 1) return;
  const allQuarters = ['Q1','Q2','Q3','Q4'];
  const qMap = {}; qData.forEach(d => { qMap[d.quarter] = d; });

  const make = (id, getter, color, max) => {
    destroyChart(id);
    const data = allQuarters.map(q => qMap[q] ? getter(qMap[q]) : null);
    npsChartInstances[id] = new Chart($(id).getContext('2d'), {
      type: 'line', data: { labels: allQuarters, datasets: [{ data, borderColor: color, backgroundColor: color + '20', borderWidth: 2, pointRadius: 4, pointBackgroundColor: color, tension: 0.3, fill: true, spanGaps: false }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: '#6b7785', font: { size: 10 } }, grid: { display: false } },
          y: { beginAtZero: true, max, ticks: { color: '#6b7785', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } } } }
    });
  };

  make('mini-promoter', d => d.pPct, '#1aab6b', 100);
  make('mini-detractor', d => d.dPct, '#e74c3c', 100);
  make('mini-passive', d => d.paPct, '#f0a030', 100);
  make('mini-responses', d => d.total, '#ff9900', undefined);
}

// ── Provider Trend Table ──
function renderProviderTrendTable() {
  const quarters = ['Q1','Q2','Q3','Q4'].filter(q => npsData[q] && npsData[q].length);
  const table = $('provider-trend-table');
  if (!quarters.length) { table.innerHTML = '<tr><td style="color:#6b7785">No data</td></tr>'; return; }
  const allProviders = new Set();
  quarters.forEach(q => npsData[q].forEach(r => { if (r.organization) allProviders.add(r.organization); }));
  let html = '<thead><tr><th>Provider</th><th>Tier</th>';
  quarters.forEach(q => html += `<th>${q} Score</th><th>${q} NPS</th>`);
  html += '<th>Trend</th></tr></thead><tbody>';
  [...allProviders].sort().forEach(prov => {
    const tier = providerTiers[prov] || 'Mainstream';
    html += `<tr><td>${prov}</td><td>${tier}</td>`;
    const scores = [];
    quarters.forEach(q => {
      const pd = npsData[q].filter(r => r.organization === prov);
      if (pd.length) {
        const n = calcNPS(pd);
        html += `<td>${pd[0].score}</td><td style="color:${n.score>=10?'#1aab6b':'#e74c3c'};font-weight:700">${n.score>=0?'+':''}${n.score}</td>`;
        scores.push(n.score);
      } else html += '<td>—</td><td>—</td>';
    });
    if (scores.length >= 2) {
      const diff = scores[scores.length-1] - scores[0];
      html += `<td style="font-weight:700;color:${diff>0?'#1aab6b':diff<0?'#e74c3c':'#6b7785'}">${diff>0?'▲':diff<0?'▼':'—'} ${diff!==0?Math.abs(diff):''}</td>`;
    } else html += '<td>—</td>';
    html += '</tr>';
  });
  table.innerHTML = html + '</tbody>';
}

// ── Improvement areas to feedback field mapping ──
const AREA_FEEDBACK_MAP = {
  'Onboarding process': { field: r => r.onboardingDetail, label: 'Onboarding' },
  'Payment collection': { field: r => r.priceFlex, label: 'Payment/Pricing' },
  'Order status management': { field: r => r.orderChallenge, label: 'Order Management' },
  'Communication with Amazon': { field: r => r.amazonCommIssue, label: 'Amazon Communication' },
  'Service offering management': { field: r => r.offerFlex, label: 'Service Offerings' },
  'Training & resources': { field: r => r.trainingWanted, label: 'Training' },
  'Communication with sellers': { field: r => r.sellerCommChallenge, label: 'Seller Communication' },
  'Service pricing management': { field: r => r.priceFlex, label: 'Service Pricing' }
};

let selectedImprovementArea = null;
let currentFilteredForImprovement = [];

function renderImprovementChart(filtered) {
  destroyChart('improvement');
  currentFilteredForImprovement = filtered;
  selectedImprovementArea = null;
  $('feedback-area-badge').style.display = 'none';
  $('feedback-area-header').textContent = 'Provider Feedback — select an area above';

  const areas = Object.keys(AREA_FEEDBACK_MAP);
  const avgRanks = areas.map(a => {
    const vals = filtered.filter(r => r.improvements[a] > 0).map(r => r.improvements[a]);
    return vals.length ? vals.reduce((s,v) => s+v, 0) / vals.length : 9;
  });
  const scores = avgRanks.map(v => Math.max(0, 9 - v));
  const bgColors = scores.map(v => v > 5 ? '#e74c3c99' : v > 3 ? '#f0a03099' : '#1aab6b99');
  const hoverColors = scores.map(v => v > 5 ? '#e74c3ccc' : v > 3 ? '#f0a030cc' : '#1aab6bcc');

  const chart = new Chart($('improvement-chart').getContext('2d'), {
    type: 'bar',
    data: { labels: areas, datasets: [{ label: 'Priority (higher = more urgent)', data: scores,
      backgroundColor: bgColors, hoverBackgroundColor: hoverColors, borderRadius: 4 }] },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const idx = elements[0].index;
          const area = areas[idx];
          selectImprovementArea(area, filtered);
        }
      },
      onHover: (evt, elements) => {
        evt.native.target.style.cursor = elements.length ? 'pointer' : 'default';
      },
      plugins: { legend: { display: false },
        tooltip: { callbacks: { afterLabel: (ctx) => {
          const area = areas[ctx.dataIndex];
          const relevantProviders = filtered.filter(r => r.improvements[area] > 0 && r.improvements[area] <= 5 && (r.npsGroup === 'Detractor' || r.npsGroup === 'Passive'));
          return `Featuring as one of the top 5 improvements\nby ${relevantProviders.length} provider(s) (passives & detractors)`;
        }}}
      },
      scales: { x: { beginAtZero: true, max: 8, ticks: { color: '#a2aab3' }, grid: { color: 'rgba(255,255,255,0.05)' }, title: { display: true, text: 'Priority Score', color: '#6b7785' } },
        y: { ticks: { color: '#a2aab3' }, grid: { display: false } } }
    }
  });
  npsChartInstances.improvement = chart;

  // Show all feedback by default
  renderFeedbackCards(filtered, null);
}

function selectImprovementArea(area, filtered) {
  selectedImprovementArea = area;
  $('feedback-area-header').textContent = `Provider Feedback — ${area}`;
  $('feedback-selected-area').textContent = area;
  $('feedback-area-badge').style.display = 'block';
  renderFeedbackCards(filtered || currentFilteredForImprovement, area);
}

function clearAreaFilter() {
  selectedImprovementArea = null;
  $('feedback-area-badge').style.display = 'none';
  $('feedback-area-header').textContent = 'Provider Feedback — select an area above';
  renderFeedbackCards(currentFilteredForImprovement, null);
}

function renderFeedbackCards(filtered, selectedArea) {
  const container = $('feedback-cards');

  if (selectedArea) {
    // Show only providers who ranked this area, with their specific feedback
    const mapping = AREA_FEEDBACK_MAP[selectedArea];
    const relevant = filtered.filter(r => r.improvements[selectedArea] > 0);
    if (!relevant.length) {
      container.innerHTML = '<p style="font-size:0.8rem;color:#6b7785">No providers ranked this area.</p>';
      return;
    }
    // Sort: detractors first, then passives, then promoters; within group by rank
    const groupOrder = { 'Detractor': 0, 'Passive': 1, 'Promoter': 2 };
    relevant.sort((a, b) => {
      const gDiff = (groupOrder[a.npsGroup] || 2) - (groupOrder[b.npsGroup] || 2);
      if (gDiff !== 0) return gDiff;
      return a.improvements[selectedArea] - b.improvements[selectedArea];
    });

    container.innerHTML = relevant.map(r => {
      const gc = r.npsGroup === 'Promoter' ? 'promoter' : r.npsGroup === 'Detractor' ? 'detractor' : 'passive';
      const rank = r.improvements[selectedArea];
      const feedback = mapping.field(r);
      const additionalContext = r.additionalFeedback;
      let body = '';
      if (feedback) {
        body += `<div class="feedback-card-text"><strong>${mapping.label}:</strong> ${feedback}</div>`;
      } else {
        body += `<div class="feedback-card-text" style="color:#6b7785"><em>No specific feedback provided for this area</em></div>`;
      }
      if (additionalContext && additionalContext.toLowerCase() !== 'n/a' && additionalContext.toLowerCase() !== 'na' && additionalContext.toLowerCase() !== 'no') {
        body += `<div class="feedback-card-text" style="margin-top:0.35rem;font-size:0.72rem;color:#6b7785"><strong>General Feedback:</strong> ${additionalContext}</div>`;
      }
      return `<div class="feedback-card">
        <div class="feedback-card-header">
          <span class="feedback-card-provider">${r.organization || 'Anonymous'}</span>
          <span class="feedback-card-score ${gc}">${r.npsGroup} (${r.score})</span>
        </div>
        <div class="feedback-card-theme">Ranked #${rank} for improvement</div>
        ${body}
      </div>`;
    }).join('');
  } else {
    // Default: show all feedback with top 3 improvement areas per provider
    const areaNames = Object.keys(AREA_FEEDBACK_MAP);
    const withFeedback = filtered.filter(r => r.onboardingDetail || r.offerFlex || r.priceFlex || r.orderChallenge || r.sellerCommChallenge || r.amazonCommIssue || r.additionalFeedback);
    if (!withFeedback.length) { container.innerHTML = '<p style="font-size:0.8rem;color:#6b7785">No detailed feedback for current filters. Click a bar above to explore.</p>'; return; }

    // Sort detractors first, then passives, then promoters
    const groupOrder = { 'Detractor': 0, 'Passive': 1, 'Promoter': 2 };
    withFeedback.sort((a, b) => (groupOrder[a.npsGroup] || 2) - (groupOrder[b.npsGroup] || 2));

    container.innerHTML = withFeedback.map(r => {
      const gc = r.npsGroup === 'Promoter' ? 'promoter' : r.npsGroup === 'Detractor' ? 'detractor' : 'passive';

      // Get top 3 improvement areas for this provider
      const ranked = areaNames.filter(a => r.improvements[a] > 0).sort((a, b) => r.improvements[a] - r.improvements[b]);
      const top3 = ranked.slice(0, 3);
      const top3Html = top3.length
        ? `<div class="feedback-card-theme">Top ${top3.length} improvements: ${top3.join(', ')}</div>`
        : '';

      // Detailed insights
      const parts = [];
      if (r.onboardingDetail) parts.push(`<strong>Onboarding:</strong> ${r.onboardingDetail}`);
      if (r.offerFlex) parts.push(`<strong>Service Offers:</strong> ${r.offerFlex}`);
      if (r.priceFlex) parts.push(`<strong>Pricing:</strong> ${r.priceFlex}`);
      if (r.orderChallenge) parts.push(`<strong>Order Mgmt:</strong> ${r.orderChallenge}`);
      if (r.sellerCommChallenge) parts.push(`<strong>Seller Comm:</strong> ${r.sellerCommChallenge}`);
      if (r.amazonCommIssue) parts.push(`<strong>Amazon Comm:</strong> ${r.amazonCommIssue}`);
      if (r.additionalFeedback) parts.push(`<strong>General Feedback:</strong> ${r.additionalFeedback}`);

      return `<div class="feedback-card">
        <div class="feedback-card-header">
          <span class="feedback-card-provider">${r.organization || 'Anonymous'}</span>
          <span class="feedback-card-score ${gc}">${r.npsGroup} (${r.score})</span>
        </div>
        ${top3Html}
        <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;color:#6b7785;font-weight:600;margin:0.4rem 0 0.2rem">Detailed Insights</div>
        <div class="feedback-card-text">${parts.join('<br>')}</div>
      </div>`;
    }).join('');
  }
}

// ── Responses Table ──
function renderResponsesTable(filtered) {
  const table = $('responses-table');
  if (!filtered.length) { table.innerHTML = '<tr><td style="color:#6b7785">No responses</td></tr>'; return; }

  // Map improvement area names to feedback fields
  const areaToField = {
    'Onboarding process': r => r.onboardingDetail || r.onboardingChallenge,
    'Payment collection': r => r.priceFlex,
    'Order status management': r => r.orderChallenge,
    'Communication with Amazon': r => r.amazonCommIssue,
    'Service offering management': r => r.offerFlex,
    'Training & resources': r => r.trainingWanted,
    'Communication with sellers': r => r.sellerCommChallenge,
    'Service pricing management': r => r.priceFlex
  };
  const areaNames = Object.keys(areaToField);

  let html = '<thead><tr><th>Provider</th><th>Score</th><th>Group</th><th>Quarter</th><th>Tier</th><th style="min-width:320px">Top Voice (feedback on #1 & #2 improvement areas)</th></tr></thead><tbody>';
  filtered.forEach(r => {
    const tier = providerTiers[r.organization] || 'Mainstream';
    const gc = r.npsGroup === 'Promoter' ? '#1aab6b' : r.npsGroup === 'Detractor' ? '#e74c3c' : '#f0a030';

    // Find the 2 areas this provider ranked as needing most improvement (rank 1 and 2)
    const ranked = areaNames
      .filter(a => r.improvements[a] > 0)
      .sort((a, b) => r.improvements[a] - r.improvements[b]);
    const top2 = ranked.slice(0, 2);
    let voiceParts = [];
    top2.forEach(area => {
      const feedback = areaToField[area](r);
      if (feedback) voiceParts.push(`<strong>${area}:</strong> ${feedback}`);
      else voiceParts.push(`<strong>${area}:</strong> <em style="color:#6b7785">ranked #${r.improvements[area]} — no detail provided</em>`);
    });
    const voiceHtml = voiceParts.length ? voiceParts.join('<br>') : '<span style="color:#6b7785">—</span>';

    html += `<tr><td>${r.organization||'Anonymous'}</td><td style="font-weight:700">${r.score}</td><td style="color:${gc};font-weight:600">${r.npsGroup}</td><td>${r.quarter||''}</td><td>${tier}</td><td style="white-space:normal;font-size:0.72rem;line-height:1.5">${voiceHtml}</td></tr>`;
  });
  table.innerHTML = html + '</tbody>';
}

// ══════════════════════════════════════════════════════════════
// ANECDOTES
// ══════════════════════════════════════════════════════════════

function handleAnecdoteSubmit(e) {
  e.preventDefault();
  anecdotes.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    provider: $('anec-provider').value.trim(), type: $('anec-type').value, theme: $('anec-theme').value,
    detail: $('anec-detail').value.trim(), manager: $('anec-manager').value.trim(),
    priority: $('anec-priority').value, status: 'Open', resolution: '',
    createdAt: new Date().toISOString(), editedAt: null
  });
  save(STORAGE.ANECDOTES, anecdotes);
  $('anecdote-form').reset(); $('anec-priority').value = 'Medium';
  renderAnecdotes();
}

function renderAnecdotes() {
  const tf = $('anec-filter-type').value, thf = $('anec-filter-theme').value;
  const pf = $('anec-filter-provider').value, prf = $('anec-filter-priority').value, sf = $('anec-filter-status').value;
  const provSelect = $('anec-filter-provider'), cp = provSelect.value;
  provSelect.innerHTML = '<option value="ALL">All Providers</option>';
  [...new Set(anecdotes.map(a => a.provider))].sort().forEach(p => { provSelect.innerHTML += `<option value="${p}">${p}</option>`; });
  provSelect.value = cp;

  let filtered = anecdotes;
  if (tf !== 'ALL') filtered = filtered.filter(a => a.type === tf);
  if (thf !== 'ALL') filtered = filtered.filter(a => a.theme === thf);
  if (pf !== 'ALL') filtered = filtered.filter(a => a.provider === pf);
  if (prf !== 'ALL') filtered = filtered.filter(a => a.priority === prf);
  if (sf !== 'ALL') filtered = filtered.filter(a => a.status === sf);

  $('anec-count').textContent = filtered.length;
  const container = $('anecdotes-list');
  if (!filtered.length) { container.innerHTML = '<p style="font-size:0.8rem;color:#6b7785;padding:1rem">No entries match filters.</p>'; return; }

  container.innerHTML = filtered.map(a => {
    const tb = {'Voice of Provider':'badge-vop','Concern':'badge-concern','Escalation':'badge-escalation','Feature Request':'badge-feature','Appreciation':'badge-appreciation'}[a.type]||'badge-vop';
    const pb = 'badge-priority-' + a.priority.toLowerCase();
    const sb = 'badge-status-' + a.status.toLowerCase().replace(/ /g,'-');
    const cd = new Date(a.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
    const ed = a.editedAt ? new Date(a.editedAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}) : null;
    return `<div class="anecdote-entry"><div class="anecdote-entry-header"><div><span class="anecdote-provider-name">${a.provider}</span><div class="anecdote-meta" style="margin-top:0.25rem"><span class="anecdote-badge ${tb}">${a.type}</span><span class="anecdote-badge" style="background:rgba(0,113,133,0.15);color:#4dd0e1">${a.theme}</span><span class="anecdote-badge ${pb}">${a.priority}</span><span class="anecdote-badge ${sb}">${a.status}</span></div></div><div class="anecdote-actions"><button onclick="openAnecdoteEdit('${a.id}')">Edit</button><button onclick="deleteAnecdote('${a.id}')">Delete</button></div></div><div class="anecdote-detail">${a.detail}</div>${a.resolution?`<div class="anecdote-resolution"><strong>Resolution:</strong> ${a.resolution}</div>`:''}<div class="anecdote-footer"><span>By: ${a.manager}</span><span>Created: ${cd}${ed?' · Edited: '+ed:''}</span></div></div>`;
  }).join('');
}

function openAnecdoteEdit(id) {
  const e = anecdotes.find(a => a.id === id); if (!e) return;
  $('edit-anec-id').value = id; $('edit-anec-provider').value = e.provider;
  $('edit-anec-type').value = e.type; $('edit-anec-theme').value = e.theme;
  $('edit-anec-priority').value = e.priority; $('edit-anec-detail').value = e.detail;
  $('edit-anec-status').value = e.status; $('edit-anec-resolution').value = e.resolution || '';
  $('anecdote-edit-modal').classList.remove('hidden');
}
function closeAnecdoteEditModal() { $('anecdote-edit-modal').classList.add('hidden'); }

function handleAnecdoteEdit(e) {
  e.preventDefault();
  const id = $('edit-anec-id').value, idx = anecdotes.findIndex(a => a.id === id);
  if (idx === -1) return;
  anecdotes[idx] = { ...anecdotes[idx],
    provider: $('edit-anec-provider').value.trim(), type: $('edit-anec-type').value,
    theme: $('edit-anec-theme').value, priority: $('edit-anec-priority').value,
    detail: $('edit-anec-detail').value.trim(), status: $('edit-anec-status').value,
    resolution: $('edit-anec-resolution').value.trim(), editedAt: new Date().toISOString()
  };
  save(STORAGE.ANECDOTES, anecdotes); closeAnecdoteEditModal(); renderAnecdotes();
}

function deleteAnecdote(id) {
  if (!confirm('Delete this entry permanently?')) return;
  anecdotes = anecdotes.filter(a => a.id !== id);
  save(STORAGE.ANECDOTES, anecdotes); renderAnecdotes();
}

// ══════════════════════════════════════════════════════════════
// ROADMAP
// ══════════════════════════════════════════════════════════════

function openRoadmapModal(editId) {
  $('rm-edit-id').value = editId || '';
  if (editId) {
    const item = roadmapItems.find(r => r.id === editId); if (!item) return;
    $('roadmap-modal-title').textContent = 'Edit Roadmap Item'; $('rm-submit-btn').textContent = 'Save Changes';
    $('rm-title').value = item.title; $('rm-quarter').value = item.quarter;
    $('rm-status').value = item.status; $('rm-priority').value = item.priority;
    $('rm-desc').value = item.description || ''; $('rm-theme').value = item.theme || '';
  } else {
    $('roadmap-modal-title').textContent = 'Add Roadmap Item'; $('rm-submit-btn').textContent = 'Add Item';
    $('roadmap-form').reset();
  }
  $('roadmap-modal').classList.remove('hidden');
}
function closeRoadmapModal() { $('roadmap-modal').classList.add('hidden'); }

function handleRoadmapSubmit(e) {
  e.preventDefault();
  const editId = $('rm-edit-id').value;
  const item = { id: editId || Date.now().toString(36) + Math.random().toString(36).slice(2,7),
    title: $('rm-title').value.trim(), quarter: $('rm-quarter').value, status: $('rm-status').value,
    priority: $('rm-priority').value, description: $('rm-desc').value.trim(), theme: $('rm-theme').value,
    createdAt: editId ? (roadmapItems.find(r=>r.id===editId)||{}).createdAt || new Date().toISOString() : new Date().toISOString()
  };
  if (editId) { const idx = roadmapItems.findIndex(r=>r.id===editId); if (idx!==-1) roadmapItems[idx]=item; }
  else roadmapItems.push(item);
  save(STORAGE.ROADMAP, roadmapItems); closeRoadmapModal(); renderRoadmap();
}

function deleteRoadmapItem(id) {
  if (!confirm('Delete this roadmap item?')) return;
  roadmapItems = roadmapItems.filter(r => r.id !== id);
  save(STORAGE.ROADMAP, roadmapItems); renderRoadmap();
}

function moveRoadmapItem(id, newStatus) {
  const item = roadmapItems.find(r => r.id === id);
  if (item) { item.status = newStatus; save(STORAGE.ROADMAP, roadmapItems); renderRoadmap(); }
}

function renderRoadmap() {
  const statuses = ['Planned','In Progress','Completed'];
  const containers = { 'Planned': $('roadmap-planned'), 'In Progress': $('roadmap-in-progress'), 'Completed': $('roadmap-completed') };
  statuses.forEach(s => { containers[s].innerHTML = ''; });
  const prioOrder = { 'High': 0, 'Medium': 1, 'Low': 2 };
  [...roadmapItems].sort((a,b) => (prioOrder[a.priority]||1) - (prioOrder[b.priority]||1)).forEach(item => {
    const c = containers[item.status]; if (!c) return;
    const pc = item.priority==='High'?'#e74c3c':item.priority==='Medium'?'#f0a030':'#6b7785';
    const moves = statuses.filter(s => s !== item.status);
    const div = document.createElement('div'); div.className = 'roadmap-item';
    div.innerHTML = `<div class="roadmap-item-title">${item.title}</div>${item.description?`<div class="roadmap-item-desc">${item.description}</div>`:''}<div class="roadmap-item-meta"><span class="roadmap-tag">${item.quarter}</span>${item.theme?`<span class="roadmap-tag">${item.theme}</span>`:''}<span class="roadmap-tag" style="background:${pc}20;color:${pc}">${item.priority}</span></div><div class="roadmap-item-actions"><button onclick="openRoadmapModal('${item.id}')">Edit</button>${moves.map(s=>`<button onclick="moveRoadmapItem('${item.id}','${s}')">→ ${s}</button>`).join('')}<button onclick="deleteRoadmapItem('${item.id}')">Delete</button></div>`;
    c.appendChild(div);
  });
  statuses.forEach(s => { if (!containers[s].children.length) containers[s].innerHTML = '<p style="font-size:0.75rem;color:#6b7785;text-align:center;padding:2rem 0">No items</p>'; });
}
