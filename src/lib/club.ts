// Tudo que identifica o clube do app (Inter). Mudar aqui muda no app inteiro.

/** Nome do time como vem da ESPN e do football-data ("Internacional", "SC Internacional"). */
export const isClubTeam = (name: string) => /^(s\.?c\.? )?internacional( ?-?rs)?$|^inter$/i.test(name.trim());

/** Sites e canais que só falam do Inter: tudo deles vale. */
// (o Canal do Gabardo saiu daqui: fala mais do Grêmio, então passa pelo filtro como qualquer outro canal)
export const CLUB_SOURCES = new Set(["oficial", "sctv", "cancha", "torcedor", "barcolorado"]);

const CLUB_TEXT = /\bInter(nacional)?\b|\bINTER(NACIONAL)?\b|\b[Cc]olorad[oa]s?\b|\bCOLORAD[OA]S?\b|[Bb]eira-?[Rr]io|\b[Gg]re-?[Nn]al\b|\bGRE-?NAL\b/; // maiúscula: "internacional" comum não conta
// outros "Inter" que não são o nosso
const OTHER_INTER = /inter de mil[aã]o|internazionale|\bmilan\b|nerazzurri|inter miami|inter de lim[ei]ira|inter de santa maria|inter-sm\b|\binter sm\b|inter santa maria|inter (?:e|x|ou) (?:napoli|juventus|roma|lazio|atalanta)|inter bogot[aá]|\bcalcio\b|san siro|scudetto|s[ée]rie a italiana|campeonato italiano|interista|lautaro|chivu|marotta|frosinone|stankovic/i;
const SURE = /\bInternacional\b|\bINTERNACIONAL\b|\b[Cc]olorad[oa]s?\b|[Bb]eira-?[Rr]io|\b[Gg]re-?[Nn]al\b/;

/** O texto fala do Inter? (e não da Inter de Milão, Inter Miami, Inter de Limeira...) */
// "Internacional" logo depois de outra palavra com maiúscula é nome de outra coisa:
// "Organização Marítima Internacional", "Aeroporto Internacional", "Emmy Internacional" (mas "Sport Club Internacional" vale)
const NOT_CLUB_NAME = /(?<![\p{L}])(?!(?:Sport|Club|SC|Do|Da|De|Dos|Das|E|O|A|X|Vs|Contra|No|Na|Pelo|Pela|Para|Com|Sobre|Ex|Novo|Nova|Diz|Vence|Perde|Empata)(?![\p{L}]))\p{Lu}\p{Ll}+\s+Internacional\b/gu;
/** Tira do texto os "Internacional" que são nome de outra coisa. */
const dropOtherNames = (text: string) => text.replace(NOT_CLUB_NAME, " ");

export function mentionsClub(raw: string): boolean {
  const text = dropOtherNames(raw);
  if (!CLUB_TEXT.test(text)) return false;
  if (OTHER_INTER.test(text) && !SURE.test(text.replace(OTHER_INTER, ""))) return false;
  return true;
}

// ----- o rival: notícias e vídeos que são sobre o Grêmio não entram, mesmo citando o Inter -----
const RIVAL = /gr[eê]mio|\bimortal\b|tricolor ga[uú]cho/i;
// o Inter pelo nome (sem contar "Gre-Nal", que aparece em "dupla Gre-Nal" de programas que só falam do Grêmio)
const CLUB_NAME = /\bInter(nacional)?\b|\bINTER(NACIONAL)?\b|\b[Cc]olorad[oa]s?\b|\bCOLORAD[OA]S?\b|[Bb]eira-?[Rr]io/;
// os dois como assunto ao mesmo tempo: "Grêmio x Inter", "Grêmio e Internacional"
const BOTH = /gr[eê]mio\s*(?:x|e|ou|vs\.?|contra|-|,)\s*(?:o\s+)?inter/i;

/** O Inter aparece antes do Grêmio (ou o Grêmio nem aparece)? Quem vem primeiro costuma ser o assunto. */
function clubFirst(text: string, club: RegExp): boolean {
  const rival = text.search(RIVAL);
  if (rival < 0) return true;
  const own = text.search(club);
  return (own >= 0 && own < rival) || BOTH.test(text);
}

/**
 * A notícia ou o vídeo é sobre o Inter?
 * - o título cita o Inter: vale, desde que o Grêmio não venha antes (aí o assunto é o Grêmio),
 *   a não ser que seja um jogo/assunto dos dois ("Grêmio x Inter");
 * - o título não cita o Inter: só vale se o título não falar do Grêmio e o resumo citar o Inter pelo nome, antes do Grêmio.
 */
export function aboutClubText(title: string, summary: string | null | undefined): boolean {
  if (mentionsClub(title)) return clubFirst(dropOtherNames(title), CLUB_TEXT);
  const s = dropOtherNames(summary ?? "");
  if (RIVAL.test(title) || !CLUB_NAME.test(s) || !mentionsClub(s)) return false;
  // só o resumo cita o Inter: precisa ter cara de futebol (senão é "transporte internacional", "etanol"...)
  if (!FOOTBALL.test(title + " " + s)) return false;
  return clubFirst(s, CLUB_NAME);
}

// palavras que mostram que o texto é de futebol
const FOOTBALL = /futebol|\bjogo|partida|\bgols?\b|t[ée]cnico|treinador|elenco|jogador|atacante|zagueiro|goleiro|lateral|volante|\bmeia\b|torc(ida|edor)|campeonato|brasileir[ãa]o|s[ée]rie [ab]\b|\bcopa\b|gauch[ãa]o|libertadores|sul-americana|rodada|\bclube|colorad|beira-?rio|est[áa]dio|contrata|rebaixa|treino|escala[çc]|cl[áa]ssico|vit[óo]ria|derrota|empate/i;

// partes de sites que não são de esporte (nesses endereços a notícia nunca é do Inter)
const NOT_SPORT_HOST = /^(f5\.|noticiasdatv\.|bluestudio\.|vida-e-estilo\.|receitas\.|tab\.)/i;
const NOT_SPORT_PATH = /^\/(?:not%C3%ADcias\/|noticias\/)?(?:economia|politica|pol%C3%ADtica|mundo|pop|splash|celebridades|agro|rural|arteagenda|cultura|entretenimento|ensino|educacao|saude|tecnologia|ciencia|money|business|turismo|viagem|moda|gastronomia|opiniao\/doleitor|geral|policia|seguranca|cidades|brasil|ambiente|clima)(?:\/|$)/i;
/** O endereço da notícia é de uma parte do site que não é de esporte (economia, política, mundo, cultura...)? */
export function notSportUrl(url: string | null | undefined): boolean {
  try {
    const u = new URL(url ?? "");
    if (NOT_SPORT_HOST.test(u.hostname)) return true;
    if (/(^|\.)cnnbrasil\.com\.br$/.test(u.hostname) && /^\/internacional\//.test(u.pathname)) return true; // na CNN "internacional" é a parte de notícias do mundo
    return NOT_SPORT_PATH.test(u.pathname);
  } catch { return false; }
}

/** Notícia ou vídeo é sobre o Inter: texto (regras acima) + endereço que não seja de outra parte do site. */
export const aboutClubItem = (title: string, summary: string | null | undefined, url?: string | null) =>
  !notSportUrl(url) && aboutClubText(title, summary);
