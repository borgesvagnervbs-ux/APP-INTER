// Cores do app: vermelho do Inter (#E30613), branco e tons escuros.
import { useColorScheme } from "react-native";

const light = {
  bg: "#f8f4f4",
  surface: "#ffffff",
  fg: "#1c0d0e",
  muted: "#75605f",
  line: "#ecdcdc",
  accent: "#E30613",
  accentInk: "#ffffff",
  head: "#E30613",
  headFg: "#ffffff",
  headMuted: "#fde3e4",
  chip: "#fbe7e8",
};
const dark: typeof light = {
  bg: "#120808",
  surface: "#1e0f10",
  fg: "#f5eaea",
  muted: "#b89c9c",
  line: "#3a2021",
  accent: "#ff4652",
  accentInk: "#1a0204",
  head: "#c00510",
  headFg: "#ffffff",
  headMuted: "#fbd9db",
  chip: "#2d1517",
};
export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === "dark" ? dark : light;
}

// Cores do Inter, usadas no cabeçalho: vermelho, branco e vermelho escuro
export const BRAND = { red: "#E30613", white: "#ffffff", deep: "#a3040d" };

// Escudo do Inter (mesma imagem usada nos jogos, vinda da ESPN)
export const CREST_URL = "https://a.espncdn.com/i/teamlogos/soccer/500/1936.png";

// Tons usados nas miniaturas sem foto (vermelhos e escuro)
export const SHADES = ["#E30613", "#a3040d", "#c7101b", "#1c0d0e", "#ff4652"];
