import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { authClient } from "../lib/auth";
import { COLORS } from "../lib/colors";

const API = Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:5173";

interface Entry {
  rank: number;
  userId: string;
  userName: string;
  totalXP: number;
}

export default function LeaderboardScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"weekly" | "monthly" | "all_time">("weekly");

  useEffect(() => {
    authClient.getSession().then(({ data }) => { setUserId(data?.user?.id ?? null); });
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`${API}api/leaderboard?period=${period}&limit=20`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { setEntries(d.leaderboard ?? []); setLoading(false); });
  }, [period]);

  const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={{ color: COLORS.textMuted, fontWeight: "700", fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🏆 Leaderboard</Text>
      </View>

      {/* Period tabs */}
      <View style={styles.tabs}>
        {(["weekly", "monthly", "all_time"] as const).map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.tab, period === p && styles.tabActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.tabText, period === p && styles.tabTextActive]}>
              {p === "all_time" ? "All Time" : p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {entries.length === 0 ? (
            <View style={{ alignItems: "center", paddingTop: 48 }}>
              <Text style={{ fontSize: 40 }}>🏁</Text>
              <Text style={styles.emptyText}>No entries yet</Text>
              <Text style={styles.emptySub}>Complete a session to appear here!</Text>
            </View>
          ) : entries.map(entry => {
            const isMe = entry.userId === userId;
            const isTop3 = entry.rank <= 3;
            return (
              <View
                key={entry.userId}
                style={[
                  styles.row,
                  isMe && styles.rowMe,
                  isTop3 && !isMe && styles.rowTop,
                ]}
              >
                <View style={styles.rank}>
                  {MEDALS[entry.rank] ? (
                    <Text style={styles.medal}>{MEDALS[entry.rank]}</Text>
                  ) : (
                    <Text style={styles.rankNum}>#{entry.rank}</Text>
                  )}
                </View>
                <Text style={[styles.name, isMe && { color: COLORS.primary }]}>
                  {isMe ? "You 👈" : entry.userName}
                </Text>
                <Text style={[styles.xp, isTop3 ? { color: COLORS.yellow } : { color: COLORS.primary }]}>
                  {entry.totalXP.toLocaleString()} XP
                </Text>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 36, height: 36, backgroundColor: COLORS.surface2, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  tabs: { flexDirection: "row", margin: 16, backgroundColor: COLORS.surface, borderRadius: 16, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  row: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: COLORS.surface, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  rowMe: { backgroundColor: "rgba(108,99,255,0.12)", borderColor: "rgba(108,99,255,0.35)" },
  rowTop: { backgroundColor: "rgba(251,191,36,0.06)", borderColor: "rgba(251,191,36,0.2)" },
  rank: { width: 36 },
  medal: { fontSize: 22 },
  rankNum: { fontSize: 13, fontWeight: "900", color: COLORS.textMuted },
  name: { flex: 1, fontSize: 14, fontWeight: "700", color: COLORS.text },
  xp: { fontSize: 15, fontWeight: "900" },
  emptyText: { fontSize: 18, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
});
