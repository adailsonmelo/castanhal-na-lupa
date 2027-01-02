const fs = require('node:fs');
const path = require('node:path');
const Ajv2020 = require('ajv/dist/2020').default;
const addFormats = require('ajv-formats').default;

const schema = JSON.parse(fs.readFileSync('schemas/public-record.schema.json', 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);

if (!ajv.validateSchema(schema)) {
  console.error(ajv.errorsText(ajv.errors, { separator: '\n' }));
  process.exit(1);
}

const validateRecord = ajv.compile(schema);
const recordsDirectory = path.resolve('data/records');
const recordFiles = fs.existsSync(recordsDirectory)
  ? fs.readdirSync(recordsDirectory).filter((name) => name.endsWith('.json')).sort()
  : [];

for (const fileName of recordFiles) {
  const filePath = path.join(recordsDirectory, fileName);
  const record = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!validateRecord(record)) {
    console.error(`${fileName}: ${ajv.errorsText(validateRecord.errors, { separator: '\n' })}`);
    process.exitCode = 1;
    continue;
  }

  const sourceRefs = new Set(record.sources.map((source) => source.ref));
  const eventIds = new Set(record.history.map((event) => event.event_id));
  const missingRefs = [
    ...record.status.source_refs,
    ...record.history.flatMap((event) => event.source_refs)
  ].filter((ref) => !sourceRefs.has(ref));
  const duplicateEventIds = record.history.length !== eventIds.size;
  const missingSupersededEvents = record.history
    .map((event) => event.supersedes)
    .filter((eventId) => eventId && !eventIds.has(eventId));

  if (missingRefs.length || duplicateEventIds || missingSupersededEvents.length) {
    console.error(`${fileName}: referências de fonte/evento inconsistentes.`);
    if (missingRefs.length) console.error(`  fontes ausentes: ${[...new Set(missingRefs)].join(', ')}`);
    if (duplicateEventIds) console.error('  event_id duplicado');
    if (missingSupersededEvents.length) console.error(`  eventos substituídos ausentes: ${missingSupersededEvents.join(', ')}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) {
  console.log(`JSON Schema draft 2020-12 válido; ${recordFiles.length} registro(s) e referências conferidos.`);
}
