// Tudo que identifica o clube do app (Inter). Mudar aqui muda no app inteiro.

/** Nome do time como vem da ESPN e do football-data ("Internacional", "SC Internacional"). */
export const isClubTeam = (name: string) => /^(s\.?c\.? )?internacional( ?-?rs)?$|^inter$/i.test(name.trim());

/** Sites e canais que só falam do Inter: tudo deles vale. */
export const CLUB_SOURCES = new Set(["oficial", "sctv", "gabardo", "cancha", "torcedor", "barcolorado"]);

const CLUB_TEXT = /\bInter(nacional)?\b|\bINTER(NACIONAL)?\b|\b[Cc]olorad[oa]s?\b|\bCOLORAD[OA]S?\b|[Bb]eira-?[Rr]io|\b[Gg]re-?[Nn]al\b|\bGRE-?NAL\b/; // maiúscula: "internacional" comum não conta
// outros "Inter" que não são o nosso
const OTHER_INTER = /inter de mil[aã]o|internazionale|\bmilan\b|nerazzurri|inter miami|inter de lim[ei]ira|inter de santa maria|inter-sm\b|\binter sm\b|inter santa maria|inter (?:e|x|ou) (?:napoli|juventus|roma|lazio|atalanta)/i;
const SURE = /\bInternacional\b|\bINTERNACIONAL\b|\b[Cc]olorad[oa]s?\b|[Bb]eira-?[Rr]io|\b[Gg]re-?[Nn]al\b/;

/** O texto fala do Inter? (e não da Inter de Milão, Inter Miami, Inter de Limeira...) */
export function mentionsClub(text: string): boolean {
  if (!CLUB_TEXT.test(text)) return false;
  if (OTHER_INTER.test(text) && !SURE.test(text.replace(OTHER_INTER, ""))) return false;
  return true;
}
