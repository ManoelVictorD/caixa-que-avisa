# Design — Caixa que Avisa

Identidade **litoral de verão**: a caixa d'água da casa de praia no
feriado em que a rede falha. Azul água profundo, areia clara e
laranja boia salva-vidas; o **medidor de nível em corte** (a caixa
vista de lado, água com onda, marcas de 30%/15%) é o elemento
central — não um gráfico genérico de dashboard. A boia salva-vidas
em conic-gradient assina o topo. Nunca a paleta da Armadaine: isto é produto de casa, não
consultoria.

## Tokens (versionados em `web/src/styles.css`)

| Token | Valor | Uso |
|---|---|---|
| `--areia` | `#f7ecd7` | fundo da página |
| `--areia-cartao` | `#fffaf0` | cartões |
| `--profundo` | `#07304a` | texto e topo |
| `--profundo-suave` | `#33566b` | texto secundário |
| `--agua` | `#0e7c9c` | água, linha do gráfico, foco de cenário |
| `--agua-clara` | `#bfe3ee` | selo normal, skeleton |
| `--boia` | `#b53a16` | alerta, limiares, foco de teclado |
| `--boia-fundo` | `#fdeadd` | fundo de alerta |
| `--ok` | `#177245` | confirmação |
| `--linha` | `#d9c9a8` | bordas |

Tipografia: pilha de sistema humanista (`Avenir Next`/`Segoe UI`)
para texto e monoespaçada só nos números/registro — duas famílias
com função. Raio 18px, sombra única, grade de 1rem. Contraste AA
conferido por ferramenta (`quality-check.mjs`): texto ≥4,5:1.
Cor nunca é o único sinal: estado tem rótulo em palavras, limiar tem
percentual escrito, cenário ativo tem `aria-pressed`.

## Estados

Carregando (skeleton do medidor, `aria-busy`), vazio (nenhum corte
inferido, nomeado no registro), erro (sem leitura do sensor, selo e
medidor em `—`), sucesso (feedback de exportação em `aria-live`),
hover/focus/active visíveis, toque ≥44px, `prefers-reduced-motion`
respeitado. Nome da caixa longo (60 caracteres) e consumo extremo
não quebram o layout (grade colapsa em 900px).

## Diferenciação

Vizinhos do lote: medidor aqui é **corte físico da caixa com onda**,
não termômetro, calendário ou placa. A autonomia em horas é o número
herói; o gráfico é apoio. Folha de contato e rubrica em
`docs/AUDITORIA-ESPECIALIZADA.md` (AUD-01/AUD-02).
