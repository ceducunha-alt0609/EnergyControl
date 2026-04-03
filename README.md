# ⚡ Painel de Energia — Condomínio

Sistema de controle de consumo de energia das áreas comuns de condomínio, com um único relógio medidor.

Feito para **síndicos** que precisam de uma ferramenta simples, gratuita e sem instalação.

---

## 🖥️ Demo

> Acesse: `https://SEU-USUARIO.github.io/energia-condominio`

---

## ✨ Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Dashboard** | Visão geral do consumo, potência ao vivo, alertas e gráfico mensal |
| **Vencimentos** | Agenda de contas e contratos com código de cores por urgência |
| **Leituras** | Registro manual com foto do relógio, aviso de proximidade da data de leitura, upload de conta com IA |
| **Histórico** | Consumo e custo por mês com gráfico comparativo |
| **Insights** | Score de eficiência, análise de tendências, dicas de economia |
| **Alertas** | Notificações por WhatsApp e e-mail (semi-automáticas) |
| **FAQ** | Perguntas frequentes com busca |

---

## 🚀 Como usar

### Opção 1 — Abrir localmente (mais simples)

1. Baixe ou clone o repositório
2. Abra o arquivo `index.html` no navegador
3. Pronto! Todos os dados são salvos no `localStorage` do navegador

### Opção 2 — GitHub Pages (recomendado)

1. Faça um fork deste repositório
2. Vá em **Settings → Pages**
3. Selecione **Branch: main** e clique em **Save**
4. Aguarde 2–3 minutos
5. Acesse: `https://SEU-USUARIO.github.io/energia-condominio`

---

## ⚙️ Configuração inicial

Após abrir o painel, acesse **Alertas → Configurações** e preencha:

- Nome do condomínio
- Número do medidor e distribuidora
- Tarifa em R$/kWh
- Meta mensal em kWh
- Dia do mês da leitura e do vencimento
- WhatsApp e e-mail do síndico

---

## 📁 Estrutura dos arquivos

```
energia-condominio/
├── index.html              ← Dashboard principal
├── css/
│   └── style.css           ← Estilos (dark mode incluído)
├── js/
│   ├── data.js             ← Dados, persistência e utilitários
│   └── app.js              ← Funções de UI compartilhadas
└── pages/
    ├── vencimentos.html    ← Agenda de contas
    ├── leituras.html       ← Registro de leituras + upload IA
    ├── historico.html      ← Histórico mensal
    ├── insights.html       ← Análise e comparativos
    ├── alertas.html        ← WhatsApp, e-mail, configurações
    └── faq.html            ← Perguntas frequentes
```

---

## 💾 Dados e privacidade

- Todos os dados são salvos no **localStorage** do navegador
- **Nenhuma informação** é enviada para servidores externos
- Use **Exportar backup JSON** regularmente (Alertas → Configurações)
- O upload de conta PDF usa a API do Claude — apenas quando você clicar em enviar

---

## 🔧 Personalização

Para adaptar ao seu condomínio, edite o arquivo `js/data.js`:

```javascript
config: {
  condNome: 'Seu Condomínio',
  medidor: 'NÚMERO-DO-MEDIDOR',
  distribuidora: 'CEMIG', // ou ENEL, COPEL, ENERGISA...
  tarifa: 0.80,           // R$/kWh
  metaMensal: 1500,       // kWh
  diaLeitura: 5,          // dia do mês
  diaVencimento: 15,
}
```

---

## 📊 Comparativo com concorrentes

| Funcionalidade | uCondo / Superlógica | seuConsumo | Este painel |
|---|:---:|:---:|:---:|
| Foco em 1 relógio de área comum | ❌ | ❌ | ✅ |
| Dashboard com meta e alertas | ❌ | ✅ (pago) | ✅ |
| Aviso de proximidade de leitura | ❌ | ❌ | ✅ |
| Upload de conta com IA | ❌ | ❌ | ✅ |
| Foto do relógio por leitura | ❌ | ❌ | ✅ |
| Sem hardware adicional | ✅ | ❌ | ✅ |
| Gratuito / open source | ❌ | ❌ | ✅ |
| Dark mode | ❌ | ❌ | ✅ |

---

## 🛠️ Tecnologias

- HTML5 + CSS3 + JavaScript puro (sem frameworks)
- [Chart.js](https://chartjs.org) para gráficos
- API do [Claude](https://claude.ai) para extração de dados de contas PDF
- `localStorage` para persistência de dados

---

## 📝 Licença

MIT — use, modifique e distribua livremente.

---

## 🤝 Contribuições

Pull requests são bem-vindos! Abra uma [issue](../../issues) para sugestões ou bugs.

---

*Desenvolvido com ❤️ para síndicos que querem controle sem complicação.*
