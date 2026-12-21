# Produto — Caixa que Avisa



## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST)

Método de Teresa Torres (Product Talk), registrado em 2026-12-21 na
passada ESP-01. A North Star já declarada neste documento é a tarefa
principal concluir sem erro e sem vazamento; aqui ela se mede, como
definição registrada e sem telemetria, pelos cenários do simulador
concluídos com autonomia projetada coerente em teste e pela suíte verde
no CI. O aparelho fala só com a rede de casa, então nenhum uso real é
coletado para medir.

Resultado mensurável buscado: a casa descobre o corte pela autonomia em
horas restantes, com tempo de economizar, chamar caminhão-pipa ou
esperar a rede voltar, em vez de descobrir quando a torneira falha.

Oportunidades do cliente, derivadas da dor documentada no README:

1. Nível em porcentagem não decide nada: sem converter em horas, a
   pessoa não sabe se espera ou age.
2. O alerta que oscila na fronteira ensina a ignorar o alerta.
3. Corte sem registro vira discussão de memória: ninguém sabe quantas
   vezes nem por quanto tempo a rede faltou.

Soluções comparadas para a oportunidade principal (a primeira):

| Solução | Como atacaria | Decisão e motivo |
|---|---|---|
| ESP32 com sensor ultrassônico, geometria da caixa e projeção de autonomia pelo consumo médio (adotada) | Mede o nível, estima consumo das quedas reais e projeta horas restantes, com alerta em 30% e 15% com histerese | Adotada: transforma nível em decisão, funciona na rede de casa sem nuvem e o simulador permite provar antes de montar |
| Boia mecânica com lâmpada de nível baixo | Acende quando o nível cruza um ponto fixo | Descartada: avisa tarde e sem autonomia; não distingue casa cheia de casa vazia |
| Aplicativo de celular alimentado por leitura manual | A pessoa lê a caixa e digita o nível para estimar autonomia | Descartada: depende de lembrar de medir justamente durante o corte, quando a rotina quebra |

Teste de suposição antes da próxima evolução: a suposição mais arriscada
é que autonomia em horas muda a conduta mais do que porcentagem. Antes
de adicionar recurso novo ao firmware, rodar os 5 cenários do simulador
com participantes e perguntar, em cada cenário, qual decisão tomariam e
em quanto tempo. Limiar declarado como hipótese, antes do teste: pelo
menos 8 de 10 participantes escolhem a conduta coerente com a autonomia
mostrada (economizar, chamar pipa ou esperar) sem ajuda. Abaixo disso,
revê-se a apresentação da autonomia antes de mexer no hardware.

## Classificação de Kano das funcionalidades

Método de Kano e outros (1984), baseline A158. Origem: hipótese
registrada com evidência do README e do firmware real, sem amostra de
moradores; coeficientes só com amostra futura. Regra de decisão:
obrigatória incompleta reprova o lançamento; indiferente e reversa não
entram sem justificativa registrada.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Medir nível e converter em litros pela geometria calibrada da caixa | Obrigatória | Sem medida confiável, autonomia e alerta viram chute |
| Tratar eco perdido, ruído e nível travado como dado ruim explícito | Obrigatória | Número inventado a partir de sensor falhando é pior que ausência de número |
| Alerta em 30% e 15% com histerese, LED e buzzer no crítico | Desempenho | Quanto mais estável o alerta, mais a casa confia e age cedo |
| Autonomia projetada em horas e dias, atualizada a cada minuto | Desempenho | É a informação que muda a decisão; precisão aqui vale mais que tela bonita |
| Registro de cortes inferidos na NVS, sobrevivendo ao apagão e rotulado como inferido | Atrativa | Quem esperava só alerta ganha histórico para cobrar a concessionária, sem vender inferência como medição |
| Simulador completo no navegador com o mesmo núcleo do firmware | Atrativa | Permite provar o comportamento antes de comprar peça, o que ninguém espera de projeto de hardware |
| Envio contínuo do nível para nuvem de terceiros | Reversa | Tira da casa um dado de rotina sem melhorar a decisão local; fora |
| Previsão de chuva e de retorno da rede por serviço externo | Indiferente | Não altera a autonomia medida; fora até haver fonte confiável e demanda |
