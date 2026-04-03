// ─── Dados centralizados com persistência localStorage ───

const STORAGE_KEY = 'energia_cond_v1';

const DEFAULT_DATA = {
  config: {
    condNome: 'Condomínio Solar das Flores',
    medidor: '47.321-8',
    distribuidora: 'CEMIG',
    tarifa: 0.80,
    metaMensal: 1500,
    diaLeitura: 5,       // dia do mês para fazer a leitura
    diaVencimento: 15,   // dia do mês do vencimento da conta
    wppNumero: '',
    emailSindico: '',
  },
  leituras: [
    { id:1, data:'2025-02-01', kwh:38, custo:30.40, obs:'', foto:null },
    { id:2, data:'2025-02-15', kwh:44, custo:35.20, obs:'Manutenção elevador', foto:null },
    { id:3, data:'2025-03-01', kwh:51, custo:40.80, obs:'Piscina aquecida', foto:null },
    { id:4, data:'2025-03-15', kwh:47, custo:37.60, obs:'', foto:null },
    { id:5, data:'2025-04-01', kwh:42, custo:33.60, obs:'', foto:null },
  ],
  vencimentos: [
    { id:1, nome:'Conta CEMIG — Abril/25',        data:'2025-04-15', valor:1027.20, tipo:'Conta de energia', pago:false },
    { id:2, nome:'Manutenção elevador',            data:'2025-04-20', valor:380.00,  tipo:'Manutenção',       pago:false },
    { id:3, nome:'Contrato limpeza — Mensal',      data:'2025-05-05', valor:1200.00, tipo:'Contrato',         pago:false },
    { id:4, nome:'Conta CEMIG — Maio/25',          data:'2025-05-15', valor:952.00,  tipo:'Conta de energia', pago:false },
    { id:5, nome:'IPTU área comum 2ª parcela',     data:'2025-05-30', valor:743.50,  tipo:'Outro',            pago:false },
  ],
  historico: [
    { mes:'Out/24', kwh:1020, custo:816.00  },
    { mes:'Nov/24', kwh:1380, custo:1104.00 },
    { mes:'Dez/24', kwh:1490, custo:1192.00 },
    { mes:'Jan/25', kwh:980,  custo:784.00  },
    { mes:'Fev/25', kwh:1340, custo:1072.00 },
    { mes:'Mar/25', kwh:1190, custo:952.00  },
  ],
  mesAtual: { kwh: 1284, dias: 27 },
  alertas: {
    wpp70: true, wpp90: true, wppVenc7: true, wppVenc2: true,
    wppSemanal: false, wppLeitura: true,
    emailRelatorio: true, emailVenc: true, emailInsights: true,
  }
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATA));
    return JSON.parse(raw);
  } catch(e) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
}

function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

// Acesso global
const DB = loadData();

// ─── Utilitários ───
function hoje() { return new Date(); }

function parseDate(str) {
  // aceita YYYY-MM-DD ou DD/MM/YYYY
  if (!str) return null;
  if (str.includes('-')) {
    const [y,m,d] = str.split('-');
    return new Date(+y, +m-1, +d);
  }
  const [d,m,y] = str.split('/');
  return new Date(+y, +m-1, +d);
}

function formatDate(str) {
  const d = parseDate(str);
  if (!d) return str;
  return d.toLocaleDateString('pt-BR');
}

function diasAte(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return 999;
  const h = hoje();
  h.setHours(0,0,0,0);
  d.setHours(0,0,0,0);
  return Math.round((d - h) / 86400000);
}

function nextId(arr) {
  return arr.length ? Math.max(...arr.map(x=>x.id||0)) + 1 : 1;
}

function moeda(v) {
  return 'R$ ' + (+v).toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 });
}

function diasParaLeitura() {
  const h = hoje();
  const diaAlvo = DB.config.diaLeitura;
  let alvo = new Date(h.getFullYear(), h.getMonth(), diaAlvo);
  if (alvo <= h) alvo = new Date(h.getFullYear(), h.getMonth()+1, diaAlvo);
  const diff = Math.round((alvo - h) / 86400000);
  return diff;
}

function diasParaVencimento() {
  const proxVenc = DB.vencimentos
    .filter(v => !v.pago && diasAte(v.data) >= 0)
    .sort((a,b) => diasAte(a.data) - diasAte(b.data));
  return proxVenc.length ? proxVenc[0] : null;
}

function porcentagemMeta() {
  return Math.min(100, Math.round((DB.mesAtual.kwh / DB.config.metaMensal) * 100));
}

function projecaoFim() {
  const diasMes = new Date(hoje().getFullYear(), hoje().getMonth()+1, 0).getDate();
  const consumidosPorDia = DB.mesAtual.kwh / DB.mesAtual.dias;
  return Math.round(consumidosPorDia * diasMes);
}

// Aviso de proximidade de leitura
function avisoLeitura() {
  const dias = diasParaLeitura();
  if (dias <= 1) return { tipo:'urgente', msg:`Leitura deveria ser feita hoje ou amanhã! (dia ${DB.config.diaLeitura})` };
  if (dias <= 3) return { tipo:'urgente', msg:`Leitura em ${dias} dias (dia ${DB.config.diaLeitura}).` };
  if (dias <= 7) return { tipo:'aviso',   msg:`Leitura em ${dias} dias (dia ${DB.config.diaLeitura}). Prepare o acesso ao medidor.` };
  return { tipo:'ok', msg:`Próxima leitura em ${dias} dias (dia ${DB.config.diaLeitura} do mês).` };
