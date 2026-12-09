# Calendário FC Porto

Todos os jogos do FC Porto numa só página: próximo jogo com contagem decrescente, resultados recentes com marcadores, classificações e um calendário para subscrever no telemóvel ou no computador.

Site: <https://fcporto-calendar.vercel.app>

## O que tem

- **Próximo jogo** com contagem decrescente.
- **Jogos seguintes** e **resultados recentes**, com marcadores.
- **Todos os jogos** da época em `/fixtures`, com filtros, pesquisa e vista de calendário.
- **Classificações** da Liga e da Liga dos Campeões.
- **Percurso nas Taças** (`/competitions/taca-portugal` e `/competitions/taca-liga`).
- **Calendário `.ics`** em `/api/calendar`, para subscrever no Apple Calendar, no Google Calendar ou no Outlook. Atualiza-se sozinho.

## Tecnologias

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 e Vitest para os testes. Está alojado na Vercel.

## Como correr localmente

Precisas de Node.js 20 ou superior.

```bash
npm install
```

Cria um ficheiro `.env.local` na raiz do projeto com o teu token do [football-data.org](https://www.football-data.org) (o plano gratuito chega):

```bash
FOOTBALL_DATA_API_TOKEN=o_teu_token
```

Depois:

```bash
npm run dev
```

Abre <http://localhost:3000>.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Compila o site (faz também a verificação de tipos) |
| `npm start` | Corre a versão compilada |
| `npm run lint` | Verifica o código com o ESLint |
| `npm test` | Corre os testes automáticos |

## Estrutura do projeto

```text
app/                  Páginas e rotas
  api/calendar/       Calendário .ics
  competitions/       Páginas de cada competição
  fixtures/           Lista completa de jogos
components/           Componentes de interface
constants/            Textos e nomes fixos
data/2026-27/         Dados escritos à mão (fixtures.ts)
lib/                  Lógica reutilizável (geração do calendário .ics)
public/logos/         Emblemas dos clubes
services/             Obtenção e junção dos dados
tests/                Testes automáticos
types/                Tipos TypeScript
```

## De onde vêm os dados

| Competição | Fonte principal | Dados manuais (`fixtures.ts`) |
| --- | --- | --- |
| Liga e Liga dos Campeões | football-data.org (jogos, datas, estado e resultado) | Marcadores, estádio, nome do adversário e data confirmada |
| Taça da Liga | Página do jogo em ligaportugal.pt (lida a partir do HTML) | Marcadores, estádio, nome do adversário |
| Taça de Portugal | Só dados manuais | Tudo |

As respostas das fontes externas ficam em cache durante 1 hora.

**Se uma fonte falhar** (API em baixo, limite de pedidos, site com outra estrutura), o site não deixa de funcionar: usa os dados manuais dessa competição e regista o erro nos logs. Se falharem as classificações, a página mostra uma mensagem em vez da tabela.

### Como os jogos da API se ligam aos dados manuais

Um jogo da API corresponde a um jogo manual quando tem a **mesma `round`** e o **mesmo `venue`** (casa ou fora). Quando há vários candidatos (por exemplo a ida e a volta de uma eliminatória), escolhe-se o de data mais próxima. Se continuar a haver dúvida, não se junta nada.

Por isso, ao acrescentar jogos das eliminatórias da Champions, usa exatamente estes nomes de ronda: `Play-off`, `Oitavos de final`, `Quartos de final`, `Meias-finais` e `Final`. Na fase de liga usa `Jornada N`.

## Como atualizar os dados à mão

Os dados manuais estão em `data/2026-27/fixtures.ts`.

**Marcadores**: no jogo, preenche a lista `goals`:

```ts
goals: [
  { team: "fc-porto", scorer: "Samu", minute: "17", penalty: false },
  { team: "opponent", scorer: "Nome do marcador", minute: "63", penalty: true },
],
```

**Data e hora**: usa o formato ISO com fuso horário. Em Portugal continental é `+01:00` de finais de março a finais de outubro (hora de verão) e `+00:00` no resto do ano.

```ts
date: "2027-01-10T20:30:00+00:00",
```

A data manual tem prioridade sobre a da API. Com `date: null` o jogo aparece como "por definir" e usa-se a data da API, se existir. Se a data oficial mudar, lembra-te de a atualizar aqui.

**Emblemas**: guarda a imagem em `public/logos/` e usa `/logos/nome.png`.

**Publicar**: depois de alterar, faz commit e push. A Vercel faz o deploy sozinha.

```bash
git add data/2026-27/fixtures.ts
git commit -m "fix: update marcadores"
git push
```

## Calendário para subscrever

O endereço é `https://fcporto-calendar.vercel.app/api/calendar`. Cada jogo dura 2 horas no calendário. Os jogos adiados aparecem com `[ADIADO]` no título e os cancelados com `[CANCELADO]`. Os jogos sem data não entram.

## Testes

```bash
npm test
```

Os testes cobrem a geração do calendário `.ics`, a junção entre a API e os dados manuais, a leitura dos dados da API, a conversão de horas de Lisboa e a leitura da página da Taça da Liga. Há também verificações aos dados manuais, para apanhar gralhas como ids repetidos ou datas inválidas.

## Alojamento (Vercel)

O projeto está ligado ao repositório do GitHub, e cada push para `main` gera um novo deploy. A variável `FOOTBALL_DATA_API_TOKEN` tem de estar definida nas *Environment Variables* do projeto.

As páginas que usam a API têm `export const dynamic = "force-dynamic"`, para que o build não faça pedidos à API (o plano gratuito tem um limite de cerca de 10 pedidos por minuto).

## Limitações conhecidas

- A época (2026/27) está fixa no código e nos dados.
- A leitura da página da Taça da Liga depende da estrutura do HTML da Liga Portugal, por isso pode deixar de funcionar se o site mudar. Nesse caso usam-se os dados manuais.
- Na Liga e na Champions só aparecem jogos que a API devolve. Um jogo que exista só em `fixtures.ts` não é mostrado.
