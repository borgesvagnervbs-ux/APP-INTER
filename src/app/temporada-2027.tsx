// Temporada 2027: tabelas, grupos e participantes já definidos dos campeonatos do Inter,
// com aviso claro do que ainda não foi definido.
import { router, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Chips, CompLogo, Crest, Header, openLink, s, Section, TeamCrest } from "../components/ui";
import { compLogo } from "../lib/data";
import { SEASON_2027, SERIE_B_ORIGIN, UPDATED_AT, type Season, type Status } from "../lib/temporada2027";
import { useTheme } from "../lib/theme";

const STATUS_TXT: Record<Status, string> = { definido: "DEFINIDO", parcial: "EM PARTE", a_definir: "A DEFINIR" };

export default function Temporada2027() {
  const t = useTheme();
  const p = useLocalSearchParams<{ c?: string }>();
  const [id, setId] = useState(SEASON_2027.some((x) => x.id === p.c) ? p.c! : SEASON_2027[0].id);
  const season = SEASON_2027.find((x) => x.id === id) ?? SEASON_2027[0];
  const back = () => (router.canGoBack() ? router.back() : router.replace("/jogos"));
  const close = <Pressable onPress={back} accessibilityRole="button" style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#fff" }}>
    <Text style={{ color: "#000", fontSize: 15, fontWeight: "600" }}>Voltar</Text></Pressable>;

  const statusColor = (st: Status) => (st === "definido" ? t.accent : st === "parcial" ? "#000" : t.muted);
  const tag = (st: Status) => <Text style={[s.tag, { backgroundColor: statusColor(st), color: "#fff" }]}>{STATUS_TXT[st]}</Text>;
  const crest = (team: string) => (team === "Inter" ? <Crest size={28} /> : <TeamCrest uri={null} team={team} />);
  const teamRow = (team: string, i: number, extra?: string) => {
    const me = team === "Inter";
    return (
      <View key={team} style={[s.row, s.trow, { gap: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }, me && { backgroundColor: t.chip }]}>
        {crest(team)}
        <Text style={{ flex: 1, color: me ? t.accent : t.fg, fontWeight: me ? "700" : "500" }} numberOfLines={1}>{team}</Text>
        {extra ? <Text style={{ color: t.muted, fontSize: 12 }}>{extra}</Text> : null}
      </View>
    );
  };
  const card = (children: ReactNode) => <View style={[s.card, { backgroundColor: t.surface, borderColor: t.line, padding: 12 }]}>{children}</View>;

  const body = (x: Season) => <>
    <View style={[s.card, { backgroundColor: t.head, borderColor: t.head, padding: 14, gap: 6, marginTop: 14 }]}>
      <View style={[s.row, { gap: 10, justifyContent: "space-between" }]}>
        <View style={[s.row, { gap: 8, flexShrink: 1 }]}><CompLogo name={x.logo} size={22} /><Text style={[s.h3, { color: "#fff", flexShrink: 1 }]}>{x.name}</Text></View>
        {tag(x.status)}
      </View>
      <Text style={{ color: "#fff", fontSize: 14 }}>{x.headline}</Text>
      {x.period !== "—" ? <Text style={{ color: t.headMuted, fontSize: 12 }}>{x.period} de 2027</Text> : null}
    </View>

    {x.groups ? <>
      <Section title="Grupos" note="grupo do Inter primeiro" />
      {[...x.groups].sort((a, b) => Number(b.teams.includes("Inter")) - Number(a.teams.includes("Inter"))).map((g) => (
        <View key={g.name} style={{ gap: 6, marginBottom: 10 }}>
          <Text style={[s.h3, { color: t.fg }]}>{g.name}</Text>
          {card(g.teams.map((tm, i) => teamRow(tm, i)))}
        </View>
      ))}
      <Text style={{ color: t.muted, fontSize: 12 }}>A classificação começa a contar na 1ª rodada. Antes disso, todos estão com 0 ponto.</Text>
    </> : null}

    {x.fixtures ? <>
      <Section title="Jogos do Inter" note="1ª fase · horários a definir" />
      {card(x.fixtures.map((f, i) => {
        const home = f.home === "Inter";
        return (
          <View key={f.round} style={{ paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, gap: 3 }}>
            <View style={[s.row, { justifyContent: "space-between" }]}>
              <Text style={{ color: t.muted, fontSize: 12 }}>{f.round} · {f.date}</Text>
              <Text style={[s.tag, { backgroundColor: home ? t.accent : "#000", color: "#fff" }]}>{home ? "EM CASA" : "FORA"}</Text>
            </View>
            <View style={[s.row, { gap: 8 }]}>
              {crest(f.home)}<Text style={[s.h3, { color: t.fg }]}>{f.home}</Text>
              <Text style={{ color: t.muted }}>×</Text>
              <Text style={[s.h3, { color: t.fg }]}>{f.away}</Text>{crest(f.away)}
            </View>
            <Text style={{ color: t.muted, fontSize: 12 }}>{f.venue}{f.note ? ` · ${f.note}` : ""}</Text>
          </View>
        );
      }))}
    </> : null}

    {x.teams ? <>
      <Section title="Participantes" note={`${x.teams.length} clubes`} />
      {card(x.teams.map((tm, i) => teamRow(tm, i, SERIE_B_ORIGIN[tm] ?? "seguiu na Série B")))}
      <Text style={{ color: t.muted, fontSize: 12, marginTop: 6 }}>A tabela com pontos aparece aqui na aba Jogos quando o campeonato começar.</Text>
    </> : null}

    <Section title="O que já está definido" />
    {card(x.facts.map((f, i) => (
      <View key={f.label} style={[s.row, { gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, alignItems: "flex-start" }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.fg, fontWeight: "700" }}>{f.label}</Text>
          <Text style={{ color: t.muted, fontSize: 13 }}>{f.value}</Text>
        </View>
        {tag(f.status)}
      </View>
    )))}

    {x.pending.length ? <>
      <Section title="Ainda não definido" />
      <View style={[s.card, { backgroundColor: t.surface, borderColor: t.line, borderStyle: "dashed", padding: 12, gap: 6 }]}>
        {x.pending.map((q) => <Text key={q} style={{ color: t.fg }}>⏳  {q}</Text>)}
      </View>
    </> : null}

    <Text style={{ color: t.muted, fontSize: 11, marginTop: 18 }}>
      Fontes (conferidas em {UPDATED_AT}):{" "}
      {x.sources.map((src, i) => <Text key={src.url} onPress={() => openLink(src.url)} style={{ color: t.accent, textDecorationLine: "underline" }}>{i ? ", " : ""}{src.label}</Text>)}
    </Text>
  </>;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="Temporada 2027" subtitle="Tabelas e grupos já definidos" right={close} />
      <ScrollView contentContainerStyle={[s.wrap, { paddingBottom: 40 }]}>
        <View style={{ marginTop: 14 }}>
          <Chips<string> padded={false} value={id} onChange={setId}
            options={SEASON_2027.map((x) => ({ id: x.id, label: x.name.replace(" 2027", ""), icon: compLogo(x.logo) }))} />
        </View>
        {body(season)}
      </ScrollView>
    </View>
  );
}
