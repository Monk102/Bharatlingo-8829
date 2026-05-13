import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { COLORS, LANGUAGES } from "../lib/colors";

const API = Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:5173";

const LEVEL_THRESHOLDS = [
  { name: "Beginner", min: 0, max: 199 },
  { name: "Learner", min: 200, max: 799 },
  { name: "Fluent", min: 800, max: 1999 },
  { name: "Master", min: 2000, max: 4999 },
  { name: "Legend", min: 5000, max: Infinity },
];

function getLevelProgress(xp: number) {
  const idx = LEVEL_THRESHOLDS.findIndex(l => xp <= l.max);
  const cur = LEVEL_THRESHOLDS[idx] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const nxt = LEVEL_THRESHOLDS[idx + 1];
  if (!nxt) return { percent: 100, label: cur.name };
  return { percent: Math.round(((xp - cur.min) / (nxt.min - cur.min)) * 100), label: cur.name };
}

export default function ProgressScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}api/progress`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}api/badges`, { credentials: "include" }).then(r => r.json()),
    ]).then(([prog, bdg]) => {
      setProgress(prog.progress ?? []);
      setBadges(bdg.badges ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const global = progress.find(p => p.languageCode === "all");

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={{ color: COLORS.textMuted, fontWeight: "700", fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📊 My Progress</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Global */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: COLORS.primary }]}>{global?.xp ?? 0}</Text>
            <Text style={styles.statLab}>Total XP</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: COLORS.orange }]}>🔥 {global?.streak ?? 0}</Text>
            <Text style={styles.statLab}>Streak</Text>
          </View>
        </View>

        {/* Languages */}
        <Text style={styles.sectionTitle}>Language Progress</Text>
        {LANGUAGES.map(lang => {
          const row = progress.find(p => p.languageCode === lang.code);
          const xp = row?.xp ?? 0;
          const { percent, label } = getLevelProgress(xp);
          return (
            <TouchableOpacity
              key={lang.code}
              style={[styles.langRow, { backgroundColor: lang.color + "12", borderColor: lang.color + "25" }]}
              onPress={() => router.push(`/learn/${lang.code}`)}
            >
              <Text style={styles.langFlag}>{lang.flag}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.langTopRow}>
                  <Text style={[styles.langName, { color: lang.color }]}>{lang.name}</Text>
                  <Text style={styles.langLevel}>{label}</Text>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${percent}%` as any, backgroundColor: lang.color }]} />
                </View>
                <Text style={styles.langXP}>{xp} XP</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Badges */}
        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgeGrid}>
          {badges.map((b, i) => (
            <View
              key={i}
              style={[
                styles.badgeCard,
                { opacity: b.earnedAt ? 1 : 0.4 },
              ]}
            >
              <Text style={styles.badgeIcon}>{b.icon}</Text>
              <Text style={styles.badgeName}>{b.name}</Text>
              <Text style={styles.badgeStatus}>{b.earnedAt ? "Earned" : "Locked"}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 36, height: 36, backgroundColor: COLORS.surface2, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  scroll: { padding: 20, gap: 16 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 18, padding: 16, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
  statVal: { fontSize: 20, fontWeight: "900" },
  statLab: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: "900", color: COLORS.text },
  langRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 18, borderWidth: 1 },
  langFlag: { fontSize: 28 },
  langTopRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  langName: { fontSize: 14, fontWeight: "900" },
  langLevel: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  barBg: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  langXP: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: { width: "30%", backgroundColor: COLORS.surface, borderRadius: 14, padding: 12, alignItems: "center", gap: 4, borderWidth: 1, borderColor: COLORS.border },
  badgeIcon: { fontSize: 28 },
  badgeName: { fontSize: 11, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  badgeStatus: { fontSize: 10, color: COLORS.textMuted },
});
