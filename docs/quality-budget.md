# Qualidade técnica — orçamento inicial

Os checks rodam em pull requests e em atualizações da branch `main`. O relatório Lighthouse fica como artefato da execução por sete dias; não é enviado a armazenamento público externo. A coleta usa `--no-sandbox` somente no runner efêmero do GitHub Actions para contornar a política de sandbox do Chromium nesse ambiente.

## Links

- O Lychee verifica URLs em HTML, XML, TXT e Markdown.
- A sessão específica da Licitanet fica fora da checagem automatizada porque é uma página dinâmica da plataforma. Conferir esse endereço manualmente quando revisar fontes e andamento do processo.
- O exemplo `http://localhost:8000/` do guia local não é um destino publicado. TCM-PA e Planalto também ficam fora do check automático porque responderam com bloqueio de acesso ou falha de conexão no runner; conferir esses portais manualmente ao revisar as fontes.
- Um link quebrado encontrado pelo check bloqueia a execução até ser corrigido ou justificado na lista de exclusão.

## Acessibilidade

- O axe verifica WCAG 2.1 níveis A e AA em 320, 360, 390, 430, 768 e 1440 px.
- Nas larguras móveis, o menu é verificado fechado e aberto.
- Violações reportadas bloqueiam o check. O axe automatizado ajuda a encontrar problemas, mas não substitui revisão por teclado e inspeção visual.

## Lighthouse e peso transferido

Os limites iniciais por carregamento móvel são:

| Recurso | Limite |
| --- | ---: |
| Transferência total | 250.000 bytes |
| JavaScript | 50.000 bytes |
| CSS | 50.000 bytes |
| Imagens | 150.000 bytes |
| Fontes | 125.000 bytes |

O orçamento de transferência é aplicado pelo Lighthouse CI. Acessibilidade abaixo de 0,95 bloqueia o check; SEO e boas práticas abaixo de 0,90 aparecem como avisos. Desempenho abaixo de 0,75 aparece como aviso, porque a pontuação móvel medida localmente foi 0,62 e deve ser comparada com a execução Linux do CI antes de virar bloqueio. Na mesma coleta local, a transferência total foi 79.128 bytes, incluindo 61.477 bytes de fontes; esses números serviram para definir limites com margem de crescimento.

## Política de fontes

- Manter no máximo duas famílias: DM Sans para texto e Manrope para títulos.
- Pedir apenas os pesos usados no CSS: DM Sans 400, 500, 600, 700 e 800; Manrope 600 e 800.
- Manter fontes de sistema como fallback.
- Não adicionar outro serviço de fontes sem revisar o orçamento e a necessidade; a transferência de fontes não deve passar de 350.000 bytes.
- As fontes vêm do Google Fonts e fazem conexões externas. Se o orçamento ou a política de privacidade do projeto mudar, reavaliar hospedagem própria antes de incluir novas famílias ou pesos.
