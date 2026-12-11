import { router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGate } from "@/lib/gate";
import {
  deadline,
  isClosed,
  longDate,
  oppById,
  Opportunity,
  SkillMatch,
} from "@/lib/opportunities";
import { useStore } from "@/lib/store";
import { useMatchLine } from "@/ui/opportunity-card";
import { BackPill, Button, Tag } from "@/ui/primitives";
import { c, f, t } from "@/ui/theme";

const matchTag: Record<
  SkillMatch,
  { label: string; tone: "green" | "blue" | "grey" }
> = {
  have: { label: "You have this", tone: "green" },
  progress: { label: "In progress", tone: "blue" },
  notyet: { label: "Not yet", tone: "grey" },
};

// Figma "M · Opportunity · detail" (2314:47136) and "· closed" (2314:47217).
export default function OpportunityDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const o = oppById(id);
  const insets = useSafeAreaInsets();
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/opportunities");

  if (!o) {
    return (
      <View
        style={[
          s.root,
          { paddingTop: insets.top + 12, paddingHorizontal: 16, gap: 16 },
        ]}
      >
        <BackPill onPress={back} />
        <Text style={t.lg}>This listing is no longer available.</Text>
      </View>
    );
  }

  return <Detail o={o} back={back} />;
}

function Detail({ o, back }: { o: Opportunity; back: () => void }) {
  const insets = useSafeAreaInsets();
  const { savedOpps, toggleSaveOpp } = useStore();
  const gate = useGate();
  const m = useMatchLine(o);
  const closed = isClosed(o);
  const d = deadline(o);
  const saved = savedOpps.includes(o.id);
  const rows: [string, string][] = [
    ["Location", o.place],
    ["Length", o.length],
    ["Pay", o.pay],
    [o.kind === "Hackathon" ? "Starts" : "Apply by", longDate(o.closes)],
  ];
  return (
    <View style={s.root}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 120 + insets.bottom,
          gap: 16,
        }}
      >
        <BackPill onPress={back} />
        {closed ? (
          <View style={s.notice}>
            <Text style={[t.sm, { color: c.amberFg }]}>
              Applications closed on {longDate(o.closes)}
            </Text>
            <Text style={[t.xsRegular, { fontSize: 13, color: c.grey700 }]}>
              We kept this page so you can see what they asked for. Look at
              similar roles that are still open.
            </Text>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Tag label={o.kind} tone="accent" />
          <Tag
            label={d.label}
            tone={closed ? "grey" : d.urgent ? "red" : "grey"}
          />
        </View>
        <View style={{ gap: 2 }}>
          <Text accessibilityRole="header" style={s.title}>
            {o.title}
          </Text>
          <Text style={t.smRegular}>{o.org}</Text>
        </View>

        <View style={s.table}>
          {rows.map(([k, v], i) => (
            <View key={k} style={[s.row, i > 0 && s.rule]}>
              <Text style={[t.smRegular, { color: c.grey500 }]}>{k}</Text>
              <Text
                style={[
                  t.sm,
                  { color: c.grey900, flexShrink: 1, textAlign: "right" },
                ]}
              >
                {v}
              </Text>
            </View>
          ))}
        </View>

        <View style={s.table}>
          <View style={{ padding: 16, paddingBottom: 12, gap: 2 }}>
            <Text style={s.cardTitle}>What they asked for</Text>
            <Text style={[t.xsRegular, { fontSize: 13, color: c.grey500 }]}>
              {m.known
                ? "Compared with the skills in your profile."
                : "Take a skill check to compare with your skills."}
            </Text>
          </View>
          {m.rows.map((r) => (
            <View key={r.name} style={[s.row, s.rule]}>
              <Text style={[t.sm, { color: c.grey900, flex: 1 }]}>
                {r.name}
              </Text>
              {m.known ? (
                <Tag
                  label={matchTag[r.status].label}
                  tone={matchTag[r.status].tone}
                />
              ) : null}
            </View>
          ))}
          {!m.known ? (
            <View style={[s.row, s.rule]}>
              <Button
                label="Check my skills"
                size="md"
                variant="secondary"
                onPress={() =>
                  gate("pathway", () =>
                    router.push({
                      pathname: "/skill-check",
                      params: { career: o.careerId },
                    }),
                  )
                }
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </View>

        <View style={[s.table, { padding: 16, gap: 8 }]}>
          <Text style={s.cardTitle}>About the role</Text>
          <Text style={t.smRegular}>{o.about}</Text>
        </View>
        <Text style={[t.xsRegular, { color: c.grey500 }]}>
          Pathway checked this listing on {longDate(o.checkedOn)}. You apply on
          the employer’s site.
        </Text>
      </ScrollView>

      <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {closed ? (
          <Button
            label="See similar roles"
            size="md"
            onPress={() => router.replace("/opportunities")}
            style={{ flex: 1 }}
          />
        ) : (
          <>
            <Button
              label={saved ? "Saved" : "Save"}
              size="md"
              variant="secondary"
              onPress={() => gate("save", () => toggleSaveOpp(o.id))}
              style={{ paddingHorizontal: 16 }}
            />
            <Button
              label="Apply on their site"
              size="md"
              onPress={() =>
                Alert.alert(
                  "Not connected yet",
                  "This is a sample listing. Applying will open the employer’s page once listings are live.",
                )
              }
              style={{ flex: 1 }}
            />
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.white },
  notice: {
    backgroundColor: "#FFF8E8",
    borderWidth: 1,
    borderColor: "#F5DFA6",
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  title: {
    fontFamily: f.heading,
    fontSize: 22,
    lineHeight: 28,
    color: c.grey900,
  },
  table: {
    borderWidth: 1,
    borderColor: c.grey100,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: c.white,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rule: { borderTopWidth: 1, borderTopColor: c.divider },
  cardTitle: {
    fontFamily: f.medium,
    fontSize: 16,
    lineHeight: 22,
    color: c.grey900,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: c.white,
    borderTopWidth: 1,
    borderTopColor: c.divider,
  },
});
