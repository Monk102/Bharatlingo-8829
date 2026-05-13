import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { authClient } from "../lib/auth";
import { COLORS, LANGUAGES } from "../lib/colors";

const API = Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:5173";

interface ProgressRow {
  languageCode: string;
  xp: number;
  streak: number;
  level: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData() {
    const { data } = await authClient.getSession();
    if (!data?.session) { router.replace("/auth"); return; }
    setUser(data.user);
    try {
      const res = await fetch(`${API}api/progress`, { credentials: "include" });
      const d = await res.json();
      setProgress(d.progress ?? []);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const global = progress.find(p => p.languageCode === "all");
  const langRows = LANGUAGES.map(l => ({
    ...l,
    xp: progress.find(p => p.languageCode === l.code)?.xp ?? 0,
    level: progress.find(p => p.languageCode === l.code)?.level,
  }));

  async function logout() {
    await authClient.signOut();
    router.replace("/auth");
  }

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
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hey {user?.name?.split(" ")[0] ?? "Learner"} 👋</Text>
            <Text style={styles.subtext}>Keep learning today!</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Global stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: COLORS.primary }]}>{global?.xp ?? 0}</Text>
            <Text style={styles.statLabel}>Total XP</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: COLORS.orange }]}>🔥 {global?.streak ?? 0}</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: COLORS.green }]}>{global?.level ?? "Beginner"}</Text>
            <Text style={styles.statLabel}>Level</Text>
          </View>
        </View>

        {/* Quick actions */}
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push("/leaderboard")}>
            <Text style={styles.quickEmoji}>🏆</Text>
            <Text style={styles.quickLabel}>Ranks</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push("/progress")}>
            <Text style={styles.quickEmoji}>📊</Text>
            <Text style={styles.quickLabel}>Progress</Text>
          </TouchableOpacity>
        </View>

        {/* Language grid */}
        <Text style={styles.sectionTitle}>Languages</Text>
        <View style={styles.langGrid}>
          {langRows.map(lang => (
            <TouchableOpacity
              key={lang.code}
              style={[styles.langCard, { borderColor: lang.color + "44", backgroundColor: lang.color + "18" }]}
              onPress={() => router.push(`/learn/${lang.code}`)}
            >
              <Text style={styles.langFlag}>{lang.flag}</Text>
              <Text style={[styles.langName, { color: lang.color }]}>{lang.name}</Text>
              <Text style={styles.langXP}>{lang.xp} XP</Text>
              {lang.level && <Text style={[styles.langLevel, { color: lang.color }]}>{lang.level}</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 20, gap: 20 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  greeting: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  subtext: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  logoutBtn: { backgroundColor: COLORS.surface2, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  logoutText: { color: COLORS.textMuted, fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 20,
    padding: 14, alignItems: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  statVal: { fontSize: 18, fontWeight: "900" },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  quickRow: { flexDirection: "row", gap: 10 },
  quickBtn: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 16,
    padding: 16, alignItems: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  quickEmoji: { fontSize: 24 },
  quickLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "900", color: COLORS.text },
  langGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  langCard: {
    width: "47%", borderRadius: 20, padding: 16, borderWidth: 1,
    alignItems: "flex-start", gap: 4,
  },
  langFlag: { fontSize: 30 },
  langName: { fontSize: 15, fontWeight: "900" },
  langXP: { fontSize: 12, color: COLORS.textMuted },
  langLevel: { fontSize: 11, fontWeight: "700" },
});
