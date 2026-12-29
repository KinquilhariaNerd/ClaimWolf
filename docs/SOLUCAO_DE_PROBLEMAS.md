# Solução de problemas

## A aba de Steam ou Epic fica aberta e não resgata
- Pode haver um captcha ou uma tela de login esperando você. Resolva na própria aba.
- Se o prazo acabar sem confirmação, a aba fecha sozinha. Você pode resgatar de novo pelo popup.

## Jogos de um mesmo dia não aparecem
- A extensão tenta cada promoção do GOG uma vez por dia.
- Jogos que não confirmaram no itch.io esperam 6 horas.

## A lista da Steam demora na primeira abertura
É a espera exigida pelos limites de requisição da Steam. Depois de carregada, a lista fica guardada por 10 minutos.

## Itens da lista do itch.io que são pagos
A lista é de terceiros e pode continuar mostrando um jogo depois que a promoção acabou. A extensão identifica os pagos e não tenta resgatá-los.

## Ver o registro de atividade
Abra o popup e use o registro de atividade junto com o **Copiar diagnóstico** (no rodapé). Cada resgate aparece com o resultado, por exemplo `claimed`, `not-confirmed` ou `signed-out`.

## Relatar um problema
Abra uma issue no repositório com:
- a versão da extensão e o navegador;
- a loja e o jogo envolvidos;
- as linhas do registro de atividade correspondentes;
- uma captura da tela, se for o caso.
