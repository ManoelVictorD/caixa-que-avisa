# SLO e recuperação — Caixa que Avisa

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (2026-12-27)

Chama-se uma pessoa quando a pagina da autonomia da caixa d'agua cai ou
passa a mostrar horas de reserva maiores que as reais, ha o que fazer
na hora (voltar a casca anterior ou corrigir a conta de consumo) e o
risco pratico e a casa ficar sem agua sem aviso. Oscilacao curta do
monitoramento, sem numero errado publicado, nao interrompe ninguem.
