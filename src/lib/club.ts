// Tudo que identifica o clube do app (Inter). Mudar aqui muda no app inteiro.

/** Nome do time como vem da ESPN e do football-data ("Internacional", "SC Internacional"). */
export const isClubTeam = (name: string) => /^(s\.?c\.? )?internacional( ?-?rs)?$|^inter$/i.test(name.trim());

/** Sites e canais que só falam do Inter: tudo deles vale. */
export const CLUB_SOURCES = new Set(["oficial", "sctv", "gabardo", "cancha", "torcedor", "barcolorado"]);

const CLUB_TEXT = /\binternacional\b|\binter\b|\bcolorad[oa]s?\b|beira-?rio|\bgre-?nal\b/i;
// outros "Inter" que não são o nosso
const OTHER_INTER = /inter de mil[aã]o|internazionale|inter miami|inter de lim[ei]ira|inter de santa maria|inter-sm\b|\binter sm\b|inter santa maria/i;
const SURE = /\binternacional\b|\bcolorad[oa]s?\b|beira-?rio|\bgre-?nal\b/i;

/** O texto fala do Inter? (e não da Inter de Milão, Inter Miami, Inter de Limeira...) */
export function mentionsClub(text: string): boolean {
  if (!CLUB_TEXT.test(text)) return false;
  if (OTHER_INTER.test(text) && !SURE.test(text.replace(OTHER_INTER, ""))) return false;
  return true;
}
