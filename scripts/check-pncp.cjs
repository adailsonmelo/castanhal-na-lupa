const fs = require('node:fs/promises');
const path = require('node:path');

const watchlistPath = path.resolve('data/pncp-watchlist.json');
const reportPath = path.resolve('reports/pncp-review.json');
const watchedFields = [
  'process_number',
  'procurement_number',
  'status_label',
  'proposal_deadline_local',
  'estimated_value_brl',
  'homologated_value_brl',
  'result_exists',
  'pncp_updated_at_local',
  'pncp_updated_at_global_local'
];

function apiDateToLocalIso(value) {
  if (value == null || value === '') return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?)?$/.exec(String(value));
  if (iso) {
    const [, year, month, day, hour = '00', minute = '00', second = '00'] = iso;
    return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?$/.exec(String(value));
  if (!match) throw new Error(`Formato de data PNCP não reconhecido: ${value}`);
  const [, day, month, year, hour = '00', minute = '00', second = '00'] = match;
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
}

function normalize(record) {
  return {
    process_number: record.processo ?? null,
    procurement_number: String(record.numeroCompra ?? ''),
    status_label: record.situacaoCompraNome ?? null,
    proposal_deadline_local: apiDateToLocalIso(record.dataEncerramentoProposta),
    estimated_value_brl: record.valorTotalEstimado ?? null,
    homologated_value_brl: record.valorTotalHomologado ?? null,
    result_exists: record.existeResultado ?? null,
    pncp_updated_at_local: apiDateToLocalIso(record.dataAtualizacao),
    pncp_updated_at_global_local: apiDateToLocalIso(record.dataAtualizacaoGlobal)
  };
}

async function fetchRecord(item) {
  const url = new URL(
    `/api/consulta/v1/orgaos/${item.cnpj}/compras/${item.year}/${item.sequence}`,
    'https://pncp.gov.br'
  );
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'CidadeNaLupa-PublicDataMonitor/1.0' },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`${item.id}: API do PNCP respondeu HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.numeroControlePNCP !== item.control_number) {
    throw new Error(`${item.id}: o identificador retornado não corresponde à lista monitorada`);
  }
  return { api_url: url.toString(), current: normalize(payload) };
}

async function main() {
  const watchlist = JSON.parse(await fs.readFile(watchlistPath, 'utf8'));
  if (!Array.isArray(watchlist.records) || watchlist.records.length === 0) {
    throw new Error('A lista monitorada não contém registros.');
  }

  const records = [];
  for (const item of watchlist.records) {
    if (!/^\d{14}$/.test(item.cnpj) || !Number.isInteger(item.year) || !Number.isInteger(item.sequence)) {
      throw new Error(`${item.id}: parâmetros inválidos para consulta ao PNCP`);
    }
    const { api_url, current } = await fetchRecord(item);
    const changes = watchedFields
      .filter((field) => current[field] !== item.baseline[field])
      .map((field) => ({ field, reviewed_baseline: item.baseline[field], api_current: current[field] }));
    records.push({
      id: item.id,
      control_number: item.control_number,
      api_url,
      official_record_url: item.official_record_url,
      baseline_verified_at: item.baseline_verified_at,
      changes,
      current
    });
  }

  const report = {
    generated_at: new Date().toISOString(),
    source: 'PNCP API de Consulta, leitura pública sem autenticação',
    review_required_before_publication: true,
    records
  };
  await fs.mkdir(path.dirname(reportPath), { recursive: true });
  await fs.writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  const changedCount = records.reduce((sum, item) => sum + item.changes.length, 0);
  console.log(`PNCP consultado: ${records.length} registro(s), ${changedCount} campo(s) diferente(s) da linha de base.`);
  console.log(`Relatório de revisão: ${path.relative(process.cwd(), reportPath)}`);
  console.log('Nenhum dado do site foi alterado ou publicado.');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
