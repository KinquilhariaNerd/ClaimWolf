<p align="center">
  <img src="docs/imagens/logo.png" alt="Logo ClaimWolf" width="200">
</p>

# ClaimWolf

**Discover. Claim. Play.** Aqui nada escapa.

Extensão para Microsoft Edge e Google Chrome que resgata automaticamente jogos grátis de várias lojas e mostra as promoções de cada uma em um só lugar.

> **Aviso:** a extensão faz ações automáticas na sua conta das lojas. Isso pode ir contra os termos de uso de cada uma delas, e o uso é de sua inteira responsabilidade. Leia [docs/RISCOS.md](docs/RISCOS.md) antes de usar.

## Telas

| Jogos grátis | DLCs grátis |
| --- | --- |
| ![Jogos grátis](docs/imagens/jogos-gratis.png) | ![DLCs grátis](docs/imagens/dlcs-gratis.png) |

| Free-to-play | Histórico |
| --- | --- |
| ![Free-to-play](docs/imagens/free-to-play.png) | ![Histórico](docs/imagens/historico.png) |

| Configurações |
| --- |
| ![Configurações](docs/imagens/configuracoes.png) |

## Lojas suportadas

| Loja | Resgate automático | Observação |
| --- | --- | --- |
| Steam | Sim | Pode demorar na primeira abertura das listas, por causa dos limites de requisição da loja. |
| Epic Games | Sim | Pode exigir que você resolva um captcha ou faça login. |
| GOG | Sim | Uma tentativa por dia para cada promoção. |
| IndieGala | Sim | Inclui a roda da fortuna, se você ativar. |
| Prime Gaming | Sim | Desligada por padrão. |
| itch.io | Sim | Lista os jogos com 100% de desconto e resgata os grátis. Veja a seção abaixo. |

Basta estar logado em cada loja que você quer usar.

## Recursos

- **Resgate automático** em intervalos que você escolhe, de 1 minuto a 1 dia, ou em horários definidos.
- **Histórico** de tudo o que foi resgatado, com a opção de copiar ou limpar.
- **Aba Jogos grátis:** as promoções de cada loja no momento.
- **Aba DLCs grátis:** conteúdos adicionais da Steam com 100% de desconto. Os que você já possui aparecem como "Na biblioteca".
- **Aba Free-to-play:** jogos gratuitos da Steam em alta ou novos, com até 200 itens, para você escolher e adicionar.
- **Configurações** por loja: cada uma mostra suas opções ao clicar na setinha.
- **Somente listar:** mostra as promoções sem resgatar nada.
- **Resgate de chaves da Steam** sem abrir abas, com a aba como reserva.

### itch.io

- A lista vem do projeto [ItchClaim](https://github.com/Smart123s/ItchClaim) e mostra os jogos com 100% de desconto.
- O resgate usa as mesmas requisições que o navegador faria ao clicar em "Claim", com a sua sessão. Quando esse caminho não consegue resolver, a extensão usa uma aba como reserva.
- Jogos pagos, e downloads que não são resgates, são ignorados.
- Um jogo que não confirmou o resgate espera 6 horas antes de nova tentativa.

## Instalação

1. Baixe o pacote da extensão (a pasta compilada).
2. Extraia o arquivo zip em uma pasta que você não vá apagar.
3. No Edge, abra `edge://extensions`. No Chrome, abra `chrome://extensions`.
4. Ative o **Modo do desenvolvedor**.
5. Clique em **Carregar sem pacote** e escolha a pasta extraída.

Para atualizar, extraia a nova versão **na mesma pasta** e clique em **Atualizar**. Assim o histórico e as configurações são mantidos.

## Uso

1. Clique no ícone da extensão.
2. Em **Configurações**, escolha as lojas que quer usar e as opções de cada uma.
3. Ative o **Resgate automático** ou use **Resgatar agora**.
4. Confira o resultado no **Histórico** e, se precisar, o registro de atividade no popup.

## Privacidade

- A extensão não guarda a sua senha.
- As requisições vão só para as lojas que você ativou, e para a lista do itch.io.
- Os dados ficam no seu navegador.

## Desenvolvimento

Requisitos: Node.js 22 ou mais novo.

```bash
npm ci          # instala as dependências
npm test        # roda os testes
npm run build   # gera a extensão em .output ou dist
```

O projeto usa [WXT](https://wxt.dev), React e TypeScript.

## Créditos

- Baseado no [Free Game Claimer](https://github.com/spin311/epic-free-games-claim), de spin311.
- A lógica de resgate do itch.io foi adaptada do [ItchClaim](https://github.com/Smart123s/ItchClaim), de Péter Tombor, sob licença MIT.

## Licença

Este projeto é distribuído sob a licença **GPL-3.0**. Veja o arquivo [LICENSE](LICENSE).
