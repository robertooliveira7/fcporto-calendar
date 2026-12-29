import type { Player } from "@/types/player";

// Plantel do FC Porto 2026/27.
// - "name" é o nome que aparece no site e que deves usar nos marcadores.
// - "aliases" são outras formas de escrever o nome que também são aceites
//   (sem acentos nem maiúsculas, "Pepê" e "pepe" já são o mesmo nome).
// - "active: false" mantém o jogador nas estatísticas, mas assinala que
//   já não faz parte do plantel (saiu ou está emprestado).
// Mantém cada jogador numa só linha: os comandos golos.mjs e jogaram.mjs
// leem este ficheiro para validar os nomes.
export const PLAYERS: Player[] = [
  // Guarda-redes
  { id: "claudio-ramos", name: "Cláudio Ramos", number: 14, position: "GR" },
  { id: "joao-costa", name: "João Costa", number: 24, position: "GR" },
  { id: "joao-afonso", name: "João Afonso", number: 50, position: "GR" },
  { id: "diogo-costa", name: "Diogo Costa", number: 99, position: "GR" },

  // Defesas
  { id: "alberto-costa", name: "Alberto Costa", number: 20, position: "DEF" },
  { id: "martim-fernandes", name: "Martim Fernandes", number: 52, position: "DEF" },
  { id: "kiwior", name: "Jakub Kiwior", number: 4, position: "DEF", aliases: ["Kiwior"] },
  { id: "bednarek", name: "Jan Bednarek", number: 5, position: "DEF", aliases: ["Bednarek"] },
  { id: "smalling", name: "Chris Smalling", number: 6, position: "DEF", aliases: ["Smalling"] },
  { id: "nehuen-perez", name: "Nehuén Pérez", number: 18, position: "DEF" },
  { id: "prpic", name: "Dominik Prpić", number: 21, position: "DEF", aliases: ["Prpić"], active: false },
  { id: "luis-gomes", name: "Luís Gomes", number: 64, position: "DEF" },
  { id: "zaidu", name: "Zaidu Sanusi", number: 12, position: "DEF", aliases: ["Zaidu", "Sanusi"] },
  { id: "joao-souza", name: "João Souza", number: 33, position: "DEF" },
  { id: "francisco-moura", name: "Francisco Moura", number: 74, position: "DEF" },

  // Médios
  { id: "pablo-rosario", name: "Pablo Rosario", number: 13, position: "MED" },
  { id: "alan-varela", name: "Alan Varela", number: 22, position: "MED", aliases: ["Varela"] },
  { id: "tiago-silva", name: "Tiago Silva", number: 58, position: "MED" },
  { id: "froholdt", name: "Victor Froholdt", number: 8, position: "MED", aliases: ["Froholdt"] },
  { id: "vasco-sousa", name: "Vasco Sousa", number: 15, position: "MED" },
  { id: "hwang-inbeom", name: "Hwang Inbeom", number: 16, position: "MED", aliases: ["In-beom Hwang", "Hwang In-beom", "Inbeom Hwang"] },
  { id: "seko-fofana", name: "Seko Fofana", number: 42, position: "MED", aliases: ["Fofana"] },
  { id: "joao-teixeira", name: "João Teixeira", number: 92, position: "MED" },
  { id: "gabri-veiga", name: "Gabri Veiga", number: 10, position: "MED", aliases: ["Gabriel Veiga", "Veiga"] },
  { id: "mateus-mide", name: "Mateus Mide", number: 89, position: "MED", aliases: ["Mide"] },
  { id: "eustaquio", name: "Stephen Eustáquio", number: 6, position: "MED", aliases: ["Eustáquio"], active: false },
  { id: "rodrigo-mora", name: "Rodrigo Mora", number: 86, position: "MED", aliases: ["Mora"], active: false },

  // Avançados
  { id: "william-gomes", name: "William Gomes", number: 7, position: "AVA", aliases: ["William da Silva", "William"] },
  { id: "pepe", name: "Pepê", number: 11, position: "AVA" },
  { id: "samu", name: "Samu", number: 9, position: "AVA", aliases: ["Samu Aghehowa", "Samuel Aghehowa"] },
  { id: "andre-silva", name: "André Silva", number: 19, position: "AVA" },
  { id: "santiago-gimenez", name: "Santiago Gimenez", number: 29, position: "AVA", aliases: ["Gimenez"] },
  { id: "eduardo-ferreira", name: "Eduardo Ferreira", number: 53, position: "AVA" },
  { id: "borja-sainz", name: "Borja Sainz", number: 17, position: "AVA", aliases: ["Sainz"] },
  { id: "gabriel-mec", name: "Gabriel Mec", number: 37, position: "AVA", aliases: ["Mec"] },
  { id: "duarte-cunha", name: "Duarte Cunha", number: 57, position: "AVA" },
  { id: "pietuszewski", name: "Oskar Pietuszewski", number: 77, position: "AVA", aliases: ["Pietuszewski"] },

  // Já saíram do clube (mantêm as estatísticas)
  { id: "deniz-gul", name: "Deniz Gül", position: "AVA", aliases: ["Gül"], active: false },
];
