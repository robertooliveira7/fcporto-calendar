export const NAVIGATION = [
  {
    label: "Início",
    href: "/",
  },
  {
    label: "Todos os Jogos",
    href: "/fixtures",
  },
  {
    label: "Competições",
    href: "/competitions",
    children: [
      {
        label: "Liga",
        href: "/competitions/liga",
      },
      {
        label: "Supertaça",
        href: "/competitions/supertaca",
      },
      {
        label: "Taça de Portugal",
        href: "/competitions/taca-portugal",
      },
      {
        label: "Taça da Liga",
        href: "/competitions/taca-liga",
      },
      {
        label: "Liga dos Campeões",
        href: "/competitions/champions-league",
      },
    ],
  },
  {
    label: "Estatísticas",
    href: "/stats",
    children: [
      {
        label: "Equipa",
        href: "/stats/team",
      },
      {
        label: "Jogadores",
        href: "/stats/players",
      },
    ],
  },
] as const;
