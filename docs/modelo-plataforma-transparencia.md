# Modelo de dados e páginas da plataforma

## Objetivo

Organizar informações municipais em registros que possam ser lidos por pessoas, ligados à fonte original e atualizados sem apagar o histórico. Este modelo descreve o que a plataforma pode publicar; não afirma dados atuais sobre representantes, obras, contratos ou orçamento.

## Princípios

- **Fonte junto com o fato:** todo status, valor, data ou atualização publicada aponta para ao menos uma fonte oficial e informa quando foi consultada.
- **Histórico preservado:** uma correção acrescenta um evento e indica o que substitui; não apaga a versão anterior.
- **Atribuição clara:** fatos de documentos oficiais, alegações de participantes e notas editoriais têm tipos distintos.
- **Sem preenchimento por inferência:** campo sem comprovação fica ausente ou como “não confirmado”, com data da consulta; vazio não vira zero nem “não aconteceu”.
- **Neutralidade:** páginas de representantes mostram mandato e atos identificáveis, sem ranking, avaliação subjetiva ou promoção partidária.
- **Dados mínimos:** não guardar CPF, RG, endereço residencial, assinaturas ou anexos pessoais em dados editoriais. Se um documento público contiver dados pessoais, revisar a necessidade antes de reproduzir ou espelhar.
- **Linguagem verificável:** cada linha do tempo explica o marco e permite abrir seu registro de origem.

## Registro comum

O esquema formal está em [`schemas/public-record.schema.json`](../schemas/public-record.schema.json). Cada item usa um envelope comum:

| Campo | Uso |
| --- | --- |
| `id` | Identificador estável da Cidade na Lupa, sem depender do título visível. |
| `record_type` | `procurement`, `contract`, `work`, `representative`, `chamber_activity` ou `budget`. |
| `title` | Nome curto e legível na lista e na página. |
| `status` | Rótulo, data de referência, explicação e referências às fontes que sustentam o status. |
| `sources` | Publicador, título, URL direta, identificador documental quando houver, data de publicação e data de consulta. |
| `history` | Eventos com data do ato, data em que o projeto os registrou, resumo, tipo de afirmação e fontes. |
| `updated_at` | Horário em que o registro foi alterado no repositório. Não substitui `accessed_at`. |
| `data` | Campos específicos do tipo de registro. Valores monetários incluem moeda, data de referência e fonte. |

As referências em `source_refs` devem resolver para um `ref` do mesmo registro. Datas de eventos usam a data do ato; horários, quando relevantes, usam ISO 8601 com fuso. Valores são BRL e não devem misturar estimativa, lance, contrato e pagamento.

## Entidades e páginas

### Contratações e contratos

- **Lista `/contratacoes/`:** número do processo, objeto curto, órgão, situação com data de referência e link ao PNCP.
- **Detalhe `/contratacoes/{id}/`:** modalidade, critério, estimativa, prazo vigente, documentos, manifestações, lances contextualizados e linha do tempo. Resultado, adjudicação, homologação e contrato aparecem como etapas distintas.
- **Contrato:** registro ligado à contratação, com número, contratado, valor assinado, vigência e fontes. O valor estimado da contratação não é tratado como valor contratado ou pago.

### Obras

- **Lista `/obras/`:** obras com contrato ou ordem de serviço documentados, situação física com data e fonte.
- **Detalhe `/obras/{id}/`:** localização pública necessária, contrato relacionado, cronograma, medições, aditivos, fiscalização e recebimentos. Percentual de avanço só aparece com fonte, método e data.
- **Regra de inclusão:** não apresentar uma contratação como obra iniciada sem ordem de serviço ou evidência oficial equivalente.

### Câmara Municipal

- **Página `/camara/`:** sessões, pautas, projetos, votações e comissões com identificadores oficiais e filtros por período e tipo.
- **Detalhe de atividade:** data, tipo, número oficial, andamento, resultado quando publicado e representantes relacionados.
- **Regra de apresentação:** não inferir intenção a partir de voto isolado nem somar faltas sem critério oficial e período explícito.

### Representantes

- **Lista `/representantes/`:** titulares de cargos municipais e vereadores, com cargo, mandato e perfil institucional.
- **Perfil `/representantes/{id}/`:** identificação pública, cargo e período, biografia institucional disponível, atos legislativos relacionados e fontes oficiais.
- **Regra de atualização:** mandato, suplência, afastamento ou mudança de cargo exigem fonte oficial e evento datado no histórico. Não incluir contato privado.

### Orçamento

- **Visão `/orcamento/{ano}/`:** orçamento anual por unidade e categoria, com valores previstos, empenhados/comprometidos, liquidados e pagos apenas quando os dados oficiais permitirem comparação coerente.
- **Detalhe:** classificação orçamentária original, período, unidade, valor, etapa da despesa, fonte e data da consulta.
- **Regra de comparação:** mostrar período e estágio ao lado de cada valor; não chamar previsão de gasto realizado nem comparar séries com classificações incompatíveis.

## Fontes e precedência

1. Registro e documento do órgão responsável no PNCP ou portal oficial de origem.
2. Diário oficial e sistemas oficiais de execução, orçamento ou atividade legislativa.
3. Plataformas operacionais indicadas pelo órgão, para eventos que elas próprias registram, sempre com data da consulta.
4. Órgãos de controle para auditorias, decisões e dados sob sua competência.

Notícia, rede social ou comentário podem ajudar a localizar um documento, mas não sustentam sozinhos um status oficial. Em divergências, preservar as duas versões e indicar quais documentos divergem até existir um ato que resolva o ponto.

## Histórico e revisão

- Cada mudança editorial relevante acrescenta um item a `history` com fonte e data.
- Correção não apaga eventos anteriores; acrescenta novo evento `correction` e usa `supersedes` quando aplicável.
- Alegação de empresa, morador ou agente recebe `claim_type: submitted_claim`; a resposta recebe seu próprio evento e fonte.
- Antes de publicar, executar `npm run check:schema`, abrir cada URL, revisar os rótulos de status e conferir que todos os `source_refs` e `supersedes` resolvem dentro do registro.
- Mudanças de identidade de pessoa, preço, resultado, contrato, pagamento ou avanço de obra requerem segunda revisão editorial.

## Implementação sugerida

1. Manter os registros em JSON versionado no repositório, validados pelo schema em CI.
2. Gerar páginas estáticas acessíveis a partir dos registros, preservando links canônicos e histórico público.
3. Adicionar importação automatizada somente para fontes com interface pública estável; toda atualização continua ligada à fonte e sujeita à revisão humana.

O primeiro registro-piloto está em [`data/records/procurement-014-2026.json`](../data/records/procurement-014-2026.json), montado a partir do PNCP e validado pelo schema. A lista `/contratacoes/` e a ficha `/contratacoes/014-2026/` são geradas dos registros de contratação. Os demais tipos continuam sem carga; cada conjunto será adicionado depois de selecionar e conferir suas fontes oficiais.
