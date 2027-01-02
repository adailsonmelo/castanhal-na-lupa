# Coleta, publicação e reversão

## Escopo inicial

O monitor atual consulta somente a API pública de Consulta do PNCP para o registro da Concorrência Eletrônica 014/2026. A API oficial usa HTTP/JSON e oferece recursos de consulta de contratações e contratos. O endpoint e os campos usados estão descritos no [Manual de Consulta do PNCP](https://pncp.gov.br/manual-consulta/pt-br/latest/singlehtml/) e no [Swagger oficial](https://pncp.gov.br/api/consulta/swagger-ui/index.html).

Não conectamos ainda Câmara, orçamento ou acompanhamento físico de obras: cada área precisa de endpoint oficial estável e uma regra de mapeamento conferida. A Licitanet permanece como fonte manual para eventos de sessão que o PNCP não publica.

## Execução

- A rotina agendada roda uma vez por semana, às segundas-feiras, e também pode ser iniciada manualmente em Actions.
- O workflow usa apenas leitura, sem token de API, e guarda o relatório como artefato por 30 dias.
- O relatório compara os campos observados com a linha de base revisada em `data/pncp-watchlist.json`.
- Uma falha de API, identificador divergente ou formato inesperado interrompe a coleta; não transforma erro técnico em status do processo.
- Alterações no relatório são candidatas para revisão, não publicação. O workflow não grava no site, não atualiza a linha de base e não abre PR automaticamente.

## Revisão humana

1. Abrir o artefato `pncp-review-report` e identificar cada campo que mudou.
2. Abrir o registro oficial e confirmar a mudança no PNCP ou no documento indicado. Não inferir resultado, contratação ou início da obra a partir de um único campo.
3. Registrar a consulta, atualizar o registro versionado e as páginas afetadas em uma branch/PR, com a fonte direta e a data de conferência.
4. Revisar o texto, os links, o histórico e a correspondência entre schema, dados e página.
5. Só após revisão e merge o dado passa a fazer parte da publicação.

## Publicação e reversão

Alterações editoriais continuam no fluxo normal de PR para `main` e publicação pelo GitHub Pages. Para reverter um erro, abrir um PR de reversão do commit que introduziu a alteração, restaurar os dados/página ao último estado sustentado por fonte e registrar a correção no histórico. Não editar a história para esconder a versão anterior; marcar a informação substituída e sua correção com novas fontes e datas.

## Limites

O monitor observa o estado atual retornado pelo PNCP, não reconstrói por si só todos os estados intermediários. Para uma linha do tempo completa, consultar o histórico oficial e registrar cada ato com sua data e documento. Horários recebidos sem fuso são guardados como horário local informado pela API; a apresentação precisa indicar a convenção antes de convertê-los.
