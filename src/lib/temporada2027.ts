// Temporada 2027 do Inter: o que já está definido (tabelas, grupos, participantes) e o que ainda falta.
// Dados fixos, conferidos na imprensa em 11/12/2026. Quando o coletor começar a trazer os jogos de 2027,
// a aba Jogos passa a mostrar tabela e classificação reais; esta tela fica como "raio-x" da temporada.
// Atualize aqui quando sair algo novo (tabela da Série B, sorteio da Copa do Brasil, horários do Gauchão).

export const UPDATED_AT = "11/12/2026";

export type Status = "definido" | "parcial" | "a_definir";
export type Fixture = { round: string; date: string; home: string; away: string; venue: string; note?: string };
export type Group = { name: string; teams: string[] };
export type Fact = { label: string; value: string; status: Status };

export type Season = {
  id: string;
  name: string;
  /** Nome do campeonato na lista COMPETITIONS (logo). */
  logo: string;
  period: string;
  status: Status;
  headline: string;
  facts: Fact[];
  groups?: Group[];
  /** Participantes quando é pontos corridos (sem grupos). */
  teams?: string[];
  fixtures?: Fixture[];
  pending: string[];
  sources: { label: string; url: string }[];
};

export const SEASON_2027: Season[] = [
  {
    id: "gauchao",
    name: "Gauchão 2027",
    logo: "Gauchão",
    period: "9 de janeiro a 7 de março",
    status: "parcial",
    headline: "Grupos e tabela da 1ª fase já divulgados pela FGF. Estreia do Inter: São José × Inter, no Passo D'Areia.",
    facts: [
      { label: "Grupo do Inter", value: "Grupo 2", status: "definido" },
      { label: "1ª fase", value: "6 rodadas: cada time enfrenta uma vez os 6 do outro grupo", status: "definido" },
      { label: "Quartas de final", value: "4 melhores de cada grupo, jogo único (1º × 4º e 2º × 3º do mesmo grupo)", status: "definido" },
      { label: "Semifinal e final", value: "Ida e volta", status: "definido" },
      { label: "Taça Farroupilha", value: "Para os eliminados nas quartas; o campeão ganha vaga na Copa do Brasil", status: "definido" },
      { label: "Rebaixamento", value: "Os 2 últimos de cada grupo jogam um quadrangular; os 2 piores caem", status: "definido" },
      { label: "Horários dos jogos", value: "A FGF divulgou só os dias", status: "a_definir" },
    ],
    groups: [
      { name: "Grupo 1", teams: ["Grêmio", "Caxias", "Guarany", "Passo Fundo", "Monsoon", "São José"] },
      { name: "Grupo 2", teams: ["Inter", "Brasil de Pelotas", "Juventude", "Ypiranga", "Novo Hamburgo", "São Luiz"] },
    ],
    fixtures: [
      { round: "1ª rodada", date: "9 ou 10/01", home: "São José", away: "Inter", venue: "Passo D'Areia" },
      { round: "2ª rodada", date: "13 ou 14/01", home: "Inter", away: "Monsoon", venue: "Beira-Rio" },
      { round: "3ª rodada", date: "16 ou 17/01", home: "Inter", away: "Guarany", venue: "Beira-Rio" },
      { round: "4ª rodada", date: "20 ou 21/01", home: "Grêmio", away: "Inter", venue: "Arena", note: "Gre-Nal" },
      { round: "5ª rodada", date: "23 ou 24/01", home: "Passo Fundo", away: "Inter", venue: "Vermelhão da Serra" },
      { round: "6ª rodada", date: "30/01", home: "Inter", away: "Caxias", venue: "Beira-Rio" },
    ],
    pending: ["Horário e TV de cada jogo", "Adversário das quartas de final (depende da 1ª fase)"],
    sources: [
      { label: "FGF", url: "https://www.fgf.com.br/noticia/fgf-divulga-tabela-basica-do-gauch-o-2027" },
      { label: "Leouve", url: "https://leouve.com.br/esportes/federacao-gaucha-de-futebol-divulga-tabela-da-primeira-fase-do-gauchao-2027/" },
    ],
  },
  {
    id: "copa-do-brasil",
    name: "Copa do Brasil 2027",
    logo: "Copa do Brasil",
    period: "6 de janeiro a 5 de dezembro",
    status: "parcial",
    headline: "O Inter estreia na 2ª fase, prevista para 27 de janeiro, em jogo único. Adversário ainda não sorteado.",
    facts: [
      { label: "Fase de estreia", value: "2ª fase (por ter caído da Série A)", status: "definido" },
      { label: "Data prevista", value: "27 de janeiro", status: "definido" },
      { label: "Formato", value: "Jogo único até a 4ª fase (mando por sorteio); ida e volta da 5ª fase em diante", status: "definido" },
      { label: "5ª fase", value: "24/02, 03/03, 17/03 e 21/04", status: "definido" },
      { label: "Oitavas de final", value: "12/05, 02/06, 20/06 e 23/06", status: "definido" },
      { label: "Adversário na 2ª fase", value: "Sai no sorteio da CBF", status: "a_definir" },
    ],
    pending: ["Sorteio da 2ª fase (adversário e mando de campo)", "Horário e local do jogo"],
    sources: [
      { label: "365Scores", url: "https://www.365scores.com/pt-br/news/magazine/rebaixados-botafogo-inter-estrear-segunda-fase-copa-do-brasil-2027/" },
      { label: "CBF", url: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027" },
    ],
  },
  {
    id: "serie-b",
    name: "Série B 2027",
    logo: "Brasileirão",
    period: "20 de março a 27 de novembro",
    status: "parcial",
    headline: "Os 20 clubes já estão definidos. A tabela de jogos ainda não foi divulgada pela CBF.",
    facts: [
      { label: "Participantes", value: "20 clubes, todos definidos", status: "definido" },
      { label: "Datas", value: "20 de março a 27 de novembro (playoffs de acesso no fim)", status: "definido" },
      { label: "Tabela de jogos", value: "A CBF ainda não divulgou", status: "a_definir" },
      { label: "Regulamento de 2027", value: "Ainda não publicado (em 2026: 2 sobem direto e 3º ao 6º jogam playoffs)", status: "a_definir" },
    ],
    teams: [
      "Inter", "Botafogo", "Chapecoense", "Remo",
      "Ferroviária", "Inter de Limeira", "Maringá", "Santa Cruz",
      "Athletic", "Atlético-GO", "Botafogo-SP", "Ceará", "CRB", "Criciúma",
      "Cuiabá", "Goiás", "Náutico", "Operário-PR", "São Bernardo", "Sport",
    ],
    pending: ["Tabela de jogos (rodadas, datas e mandos)", "Regulamento oficial de 2027"],
    sources: [
      { label: "CBF", url: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027" },
      { label: "Curtindo POA", url: "https://curtindopoa.com.br/serie-b-brasileirao-2027-times-calendario-internacional/" },
    ],
  },
  {
    id: "continental",
    name: "Libertadores / Sul-Americana",
    logo: "Sul-Americana",
    period: "—",
    status: "definido",
    headline: "O Inter não disputa competição continental em 2027: terminou o Brasileirão 2026 em 18º e foi rebaixado.",
    facts: [{ label: "Vaga em 2027", value: "Não tem", status: "definido" }],
    pending: [],
    sources: [{ label: "Exame", url: "https://exame.com/esporte/brasileirao-2026-veja-quem-vai-a-libertadores-a-sul-americana-e-quem-caiu/" }],
  },
];

/** Grupo de origem de cada clube da Série B 2027 (para mostrar de onde veio). */
export const SERIE_B_ORIGIN: Record<string, string> = {
  "Inter": "caiu da Série A", "Botafogo": "caiu da Série A", "Chapecoense": "caiu da Série A", "Remo": "caiu da Série A",
  "Ferroviária": "subiu da Série C", "Inter de Limeira": "subiu da Série C", "Maringá": "subiu da Série C", "Santa Cruz": "subiu da Série C",
};
