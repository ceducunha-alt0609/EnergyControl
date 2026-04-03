// ─── app.js — funções compartilhadas de UI ───

function toggleNav() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// Marca link ativo no nav
(function(){
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === path) a.classList.add('active');
    else a.classList.remove('active');
  });
})();

// ─── Dashboard ───
function renderAlertasHome() {
  const el = document.getElementById('alertasHome');
  if (!el) return;
  const pct = porcentagemMeta();
  const leit = avisoLeitura();
  const proxVenc = diasParaVencimento();
  let html = '';

  if (proxVenc) {
    const d = diasAte(proxVenc.data);
    if (d <= 12) {
      const cls = d <= 3 ? 'alert-red' : 'alert-amber';
      const ic = d <= 3 ? '#A32D2D' : '#BA7517';
      html += `<div class="alert-box ${cls}">
        ${iconAlert(ic)}
        <div class="alert-text"><strong>Conta vence em ${d} dia${d===1?'':'s'}</strong>${proxVenc.nome} — ${moeda(proxVenc.valor)} em ${formatDate(proxVenc.data)}.</div>
      </div>`;
    }
  }

  if (leit.tipo !== 'ok') {
    const cls = leit.tipo === 'urgente' ? 'alert-red' : 'alert-amber';
    const ic  = leit.tipo === 'urgente' ? '#A32D2D' : '#BA7517';
    html += `<div class="alert-box ${cls}">${iconAlert(ic)}<div class="alert-text"><strong>Aviso de leitura</strong>${leit.msg}</div></div>`;
  }

  if (pct >= 90) {
    html += `<div class="alert-box alert-red">${iconAlert('#A32D2D')}<div class="alert-text"><strong>${pct}% da meta consumida</strong>Risco de ultrapassar o limite antes do fim do mês.</div></div>`;
  } else if (pct >= 70) {
    html += `<div class="alert-box alert-amber">${iconAlert('#BA7517')}<div class="alert-text"><strong>${pct}% da meta consumida</strong>Faltam ${DB.config.metaMensal - DB.mesAtual.kwh} kWh para atingir o limite.</div></div>`;
  }

  el.innerHTML = html;
}

function renderVencHome() {
  const el = document.getElementById('vencHome');
  if (!el) return;
  const sorted = DB.vencimentos.filter(v=>!v.pago).sort((a,b)=>diasAte(a.data)-diasAte(b.data)).slice(0,3);
  el.innerHTML = sorted.map(v => vencRow(v)).join('');
}

function renderLeitHome() {
  const el = document.getElementById('leitHome');
  if (!el) return;
  const recent = [...DB.leituras].reverse().slice(0,3);
  el.innerHTML = recent.map(l => `
    <div class="row">
      <div class="row-left">
        <div class="row-title">${formatDate(l.data)}</div>
        <div class="row-sub">${l.obs||'—'}</div>
      </div>
      <div class="row-right">
        <div class="row-main">${l.kwh} kWh</div>
        <div class="row-sec">${moeda(l.custo)}</div>
      </div>
    </div>`).join('');
}

function initChartHome() {
  const canvas = document.getElementById('chartHome');
  if (!canvas || typeof Chart === 'undefined') return;
  new Chart(canvas, {
    type: 'bar',
    data: {
      labels: DB.historico.map(h=>h.mes),
      datasets: [
        { label:'kWh', data: DB.historico.map(h=>h.kwh), backgroundColor:'#3266ad', borderRadius:3, barPercentage:.6 },
        { label:'Meta', data: Array(DB.historico.length).fill(DB.config.metaMensal), type:'line', borderColor:'#E24B4A', borderDash:[4,4], borderWidth:1.5, pointRadius:0, fill:false, tension:0 }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display:false } },
      scales:{
        x:{ grid:{display:false}, ticks:{font:{size:10}, autoSkip:false} },
        y:{ beginAtZero:true, ticks:{font:{size:10}, callback:v=>v+''}, grid:{color:'rgba(128,128,128,0.1)'}, min:0, max:1800 }
      }
    }
  });
}

function updatePotencia() {
  const el = document.getElementById('m-pot');
  if (!el) return;
  let kw = 5.8;
  setInterval(()=>{
    kw += (Math.random()-.5)*.3;
    kw = Math.max(3, Math.min(8, kw));
    el.textContent = kw.toFixed(1) + ' kW';
  }, 3000);
}

// ─── Helpers de UI ───
function vencRow(v) {
  const d = diasAte(v.data);
  const [dd, mm, yy] = formatDate(v.data).split('/');
  const meses = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const mAbr = meses[parseInt(mm)-1];
  let bg='#F1EFE8', cor='#5F5E5A', bCls='badge-neu', bTxt=d+' dias';
  if (d<=2)  { bg='#FCEBEB'; cor='#A32D2D'; bCls='badge-urg'; bTxt='Urgente'; }
  else if(d<=7)  { bg='#FAEEDA'; cor='#854F0B'; bCls='badge-alt'; bTxt=d+' dias'; }
  else if(d<=15) { bg='#E6F1FB'; cor='#185FA5'; bCls='badge-info'; bTxt=d+' dias'; }
  return `<div class="venc-item">
    <div class="venc-day-box" style="background:${bg}">
      <div class="venc-day-n" style="color:${cor}">${dd}</div>
      <div class="venc-day-m" style="color:${cor}">${mAbr}</div>
    </div>
    <div class="venc-info">
      <div class="venc-nome">${v.nome}</div>
      <div class="venc-det">${v.tipo}</div>
    </div>
    <div class="venc-val">
      <div class="venc-r">${moeda(v.valor)}</div>
      <span class="badge ${bCls}">${bTxt}</span>
    </div>
  </div>`;
}

function iconAlert(color) {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" style="flex-shrink:0;margin-top:1px"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
}

function iconInfo(color) {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
}

function iconCheck(color) {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" style="flex-shrink:0;margin-top:1px"><polyline points="20,6 9,17 4,12"/></svg>`;
}

function showMsg(id, ms=2500) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = 'block';
  setTimeout(()=>el.style.display='none', ms);
}

// Exportar dados como JSON
function exportarDados() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'energia-backup.json';
  a.click(); URL.revokeObjectURL(url);
}
