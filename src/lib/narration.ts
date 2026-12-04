// Quais lives estão narrando o jogo do Inter (sem dependências: dá para testar com node).
type Live = { source_id: string; title: string; live_status: string | null; live_starts_at: string | null };
type Game = { home_team: string; away_team: string; kickoff_at: string };

/** Canais que só falam do Inter: uma "jornada" deles no dia do jogo é a narração do jogo. */
import { CLUB_SOURCES, isClubTeam } from "./club";
const plain = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** A live está narrando este jogo? Precisa estar no ar, ter começado no dia do jogo (até 12 h antes) e o título
 *  citar o jogo: "Inter x Mirassol", "Mirassol x Inter", "Jornada do Inter", "narração"...
 *  Pré-jogo, pós-jogo, coletiva e melhores momentos ficam de fora. */
export function narratesMatch(l: Live, m: Game, now = Date.now()): boolean {
  if (l.live_status !== "live") return false;
  const kick = Date.parse(m.kickoff_at);
  if (now > kick + 4 * 3600_000) return false;
  if (l.live_starts_at && Date.parse(l.live_starts_at) < kick - 12 * 3600_000) return false;
  const t = plain(l.title);
  if (/pre[ -]?jogo|pos[ -]?jogo|coletiva|entrevista|melhores momentos|gols de|resumo|bastidores/.test(t)) return false;
  const ours = /\binter\b|internacional|colorad/.test(t) || CLUB_SOURCES.has(l.source_id);
  if (!ours) return false;
  const rival = plain(isClubTeam(m.home_team) ? m.away_team : m.home_team);
  const words = rival.split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !["clube", "esporte", "sport", "club", "futebol"].includes(w));
  if (/gremio/.test(rival)) words.push("gremio", "gre-nal", "grenal");
  if (words.some((w) => t.includes(w))) return true;          // Inter x Mirassol / Mirassol x Inter
  return /jornada|narra|transmiss/.test(t);                       // "Jornada do Inter", "narração ao vivo"
}
