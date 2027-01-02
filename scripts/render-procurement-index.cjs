const fs = require('node:fs');
const path = require('node:path');

const recordsDir = path.resolve('data/records');
const outputPath = path.resolve('contratacoes/index.html');
const records = fs.readdirSync(recordsDir)
  .filter((file) => /^procurement-.*\.json$/.test(file))
  .map((file) => JSON.parse(fs.readFileSync(path.join(recordsDir, file), 'utf8')))
  .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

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

function formatMoney(money) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: money.currency }).format(money.amount);
}

function recordPath(record) {
  const slug = record.id.replace(/^contratacao-/, '');
  return `${slug}/`;
}

const cards = records.map((record) => {
  const officialSource = record.sources.find((source) => source.kind === 'official_record');
  return `
      <article class="procurement-card">
        <div class="procurement-card-top"><span class="procurement-type">CONTRATAÇÃO · ${escapeHtml(record.municipality.toUpperCase())}</span><span class="procurement-status">${escapeHtml(record.status.label)}</span></div>
        <h2><a href="${escapeHtml(recordPath(record))}">${escapeHtml(record.title)}</a></h2>
        <p>${escapeHtml(record.data.object_summary)}</p>
        <dl class="procurement-facts">
          <div><dt>Processo</dt><dd>${escapeHtml(record.data.process_number)}</dd></div>
          <div><dt>Valor estimado</dt><dd>${formatMoney(record.data.estimated_value)}</dd></div>
          <div><dt>Status consultado</dt><dd>${escapeHtml(formatDate(record.status.as_of))}</dd></div>
        </dl>
        <p class="procurement-card-foot">Fontes e histórico conferidos em ${escapeHtml(formatDate(record.updated_at))} · <a href="${escapeHtml(recordPath(record))}">Abrir ficha <span aria-hidden="true">↗</span></a>${officialSource ? ` · <a href="${escapeHtml(officialSource.url)}" target="_blank" rel="noopener noreferrer">Fonte PNCP <span aria-hidden="true">↗</span></a>` : ''}</p>
      </article>`;
}).join('');

const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#172629">
  <meta name="description" content="Contratações públicas de Castanhal acompanhadas pela Cidade na Lupa, com fontes oficiais, datas de consulta e histórico.">
  <link rel="canonical" href="https://cidadenalupa.com.br/contratacoes/">
  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@600;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../record-page.css">
  <title>Contratações acompanhadas — Cidade na Lupa</title>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="record-header">
    <a class="record-brand" href="../index.html#topo"><span class="record-brand-mark" aria-hidden="true">CL</span><span>CIDADE <b>NA LUPA</b><small>INFORMAÇÃO PÚBLICA · PARTICIPAÇÃO CIDADÃ</small></span></a>
    <a class="record-back" href="../index.html#sobre">Voltar ao dossiê</a>
  </header>
  <main id="conteudo" class="record-main">
    <nav class="record-breadcrumb" aria-label="Você está em"><a href="../index.html">Início</a><span aria-hidden="true">/</span><span aria-current="page">Contratações</span></nav>
    <section class="record-hero" aria-labelledby="record-title">
      <p class="record-kicker">TRANSPARÊNCIA · CASTANHAL/PA</p>
      <h1 id="record-title">Contratações públicas acompanhadas</h1>
      <p class="record-explanation">Registros organizados com situação, datas, valores e histórico ligados às fontes oficiais consultadas. Cada ficha informa quando os dados foram conferidos.</p>
    </section>
    <section class="procurement-list" aria-label="Lista de contratações">
      ${cards || '<p class="record-note">Ainda não há registros estruturados de contratação nesta lista.</p>'}
    </section>
    <p class="record-updated">Esta lista inclui ${records.length} ${records.length === 1 ? 'registro estruturado' : 'registros estruturados'}.</p>
  </main>
  <footer class="record-footer"><a href="../index.html">Cidade na Lupa</a><span>Fontes oficiais · Castanhal/PA</span></footer>
</body>
</html>
`;

if (process.argv.includes('--check')) {
  const existing = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf8') : '';
  if (existing !== html) {
    console.error('A lista gerada não corresponde aos registros atuais. Rode npm run build:records e revise o diff.');
    process.exit(1);
  }
  console.log('Lista de contratações conferida: corresponde aos registros estruturados.');
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html, 'utf8');
  console.log(`Lista de contratações gerada: ${path.relative(process.cwd(), outputPath)}`);
}
