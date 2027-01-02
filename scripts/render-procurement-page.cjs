const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.resolve('data/records/procurement-014-2026.json');
const outputPath = path.resolve('contratacoes/014-2026/index.html');
const record = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

function formatDeadline(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) return escapeHtml(value);
  const [, year, month, day, hour, minute] = match;
  return `${day}/${month}/${year}, às ${hour}h${minute === '00' ? '' : `:${minute}`} (Brasília)`;
}

function formatMoney(money) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: money.currency
  }).format(money.amount);
}

function renderSources() {
  return record.sources.map((source) => `
        <li class="record-source">
          <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} <span aria-hidden="true">↗</span></a>
          <p>${escapeHtml(source.publisher)} · consulta em ${formatDate(source.accessed_at)}${source.document_id ? ` · ID ${escapeHtml(source.document_id)}` : ''}</p>
        </li>`).join('');
}

function renderHistory() {
  return [...record.history]
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .map((event) => `
        <li class="record-event">
          <time datetime="${escapeHtml(event.event_date)}">${formatDate(event.event_date)}</time>
          <div><p>${escapeHtml(event.summary)}</p><small>Registro conferido em ${formatDate(event.recorded_at)}</small></div>
        </li>`).join('');
}

const canonical = 'https://cidadenalupa.com.br/contratacoes/014-2026/';
const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#172629">
  <meta name="description" content="Ficha estruturada da Concorrência Eletrônica 014/2026 de Castanhal, com status, prazo, valor estimado, histórico e fontes oficiais.">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@600;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../../record-page.css">
  <title>${escapeHtml(record.title)} — Cidade na Lupa</title>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="record-header">
    <a class="record-brand" href="../../index.html#topo">
      <span class="record-brand-mark" aria-hidden="true">CL</span>
      <span>CIDADE <b>NA LUPA</b><small>INFORMAÇÃO PÚBLICA · PARTICIPAÇÃO CIDADÃ</small></span>
    </a>
    <a class="record-back" href="../../index.html#sobre">Voltar ao dossiê 001</a>
  </header>
  <main id="conteudo" class="record-main">
    <nav class="record-breadcrumb" aria-label="Você está em">
      <a href="../../index.html">Início</a><span aria-hidden="true">/</span><a href="../">Contratações</a><span aria-hidden="true">/</span><span aria-current="page">014/2026</span>
    </nav>
    <section class="record-hero" aria-labelledby="record-title">
      <p class="record-kicker">CONTRATAÇÃO · CASTANHAL/PA</p>
      <h1 id="record-title">${escapeHtml(record.title)}</h1>
      <div class="record-status">
        <span class="record-status-dot" aria-hidden="true"></span>
        <div><strong>${escapeHtml(record.status.label)}</strong><small>Consulta em ${formatDate(record.status.as_of)}</small></div>
      </div>
      <p class="record-explanation">${escapeHtml(record.status.explanation)}</p>
    </section>
    <section class="record-facts" aria-label="Dados da contratação">
      <article><span>PROCESSO</span><strong>${escapeHtml(record.data.process_number)}</strong></article>
      <article><span>PROCEDIMENTO</span><strong>${escapeHtml(record.data.procedure)} 014/2026</strong></article>
      <article><span>VALOR ESTIMADO</span><strong>${formatMoney(record.data.estimated_value)}</strong><small>Estimativa publicada; não é preço contratado ou pago.</small></article>
      <article><span>FIM DO PRAZO DE PROPOSTAS</span><strong>${formatDeadline(record.data.proposal_deadline)}</strong></article>
    </section>
    <section class="record-object" aria-labelledby="record-object-title">
      <h2 id="record-object-title">Objeto</h2>
      <p>${escapeHtml(record.data.object_summary)}</p>
    </section>
    <section class="record-section" aria-labelledby="record-history-title">
      <p class="record-kicker">HISTÓRICO VERIFICADO</p>
      <h2 id="record-history-title">Marcos e consultas</h2>
      <ol class="record-history">${renderHistory()}
      </ol>
    </section>
    <aside class="record-note"><strong>Como ler esta ficha</strong><p>Os marcos descrevem o que as fontes vinculadas registram. O status do PNCP e a ausência de resultado nesse retorno não confirmam, por si só, todas as etapas posteriores.</p></aside>
    <section class="record-section" aria-labelledby="record-sources-title">
      <p class="record-kicker">FONTES ORIGINAIS</p>
      <h2 id="record-sources-title">Consulte os registros</h2>
      <ul class="record-sources">${renderSources()}
      </ul>
    </section>
    <p class="record-updated">Dados estruturados atualizados em <time datetime="${escapeHtml(record.updated_at)}">${formatDate(record.updated_at)}</time>. As fontes e datas de consulta aparecem em cada registro.</p>
  </main>
  <footer class="record-footer"><a href="../../index.html">Cidade na Lupa</a><span>Dossiê 001 · Castanhal/PA</span></footer>
</body>
</html>
`;

if (process.argv.includes('--check')) {
  const existing = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf8') : '';
  if (existing !== html) {
    console.error('A ficha gerada não corresponde aos dados atuais. Rode npm run build:records e revise o diff.');
    process.exit(1);
  }
  console.log('Ficha estática conferida: corresponde ao registro estruturado.');
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html, 'utf8');
  console.log(`Ficha estática gerada: ${path.relative(process.cwd(), outputPath)}`);
}
