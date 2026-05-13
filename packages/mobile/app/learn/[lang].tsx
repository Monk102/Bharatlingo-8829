import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, LANGUAGES } from "../../lib/colors";

const MODES = [
  { id: "flashcard", label: "Flashcards", icon: "🃏", desc: "Flip cards, test yourself" },
  { id: "voice",     label: "Speak",      icon: "🎤", desc: "Say words aloud" },
  { id: "listen",    label: "Listen",     icon: "👂", desc: "Hear & match" },
];
const CATEGORIES = ["all", "greetings", "numbers", "food", "colors", "animals", "family", "travel", "body"];

import { useState } from "react";

export default function LearnScreen() {
  const { lang } = useLocalSearchParams<{ lang: string }>();
  const router = useRouter();
  const language = LANGUAGES.find(l => l.code === lang);
  const [mode, setMode] = useState("flashcard");
  const [category, setCategory] = useState("all");

  if (!language) return null;
  const { color, flag, name } = language;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: COLORS.bg }]}>
      <StatusBar style="light" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={{ color: COLORS.textMuted, fontWeight: "700", fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.langFlag}>{flag}</Text>
        <Text style={[styles.langName, { color }]}>{name}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Mode */}
        <Text style={styles.sectionLabel}>Practice Mode</Text>
        <View style={styles.modeGrid}>
          {MODES.map(m => (
            <TouchableOpacity
              key={m.id}
              style={[
                styles.modeCard,
                {
                  backgroundColor: mode === m.id ? color + "22" : COLORS.surface,
                  borderColor: mode === m.id ? color : COLORS.border,
                },
              ]}
              onPress={() => setMode(m.id)}
            >
              <Text style={styles.modeIcon}>{m.icon}</Text>
              <Text style={[styles.modeLabel, { color: mode === m.id ? color : COLORS.text }]}>{m.label}</Text>
              <Text style={styles.modeDesc}>{m.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Categories */}
        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.catWrap}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.catBtn,
                {
                  backgroundColor: category === cat ? color : COLORS.surface2,
                  borderColor: category === cat ? color : COLORS.border,
                },
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.catText, { color: category === cat ? "#fff" : COLORS.textMuted }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Start */}
        <TouchableOpacity
          style={[styles.startBtn, { backgroundColor: color }]}
          onPress={() => router.push(`/session/${lang}?mode=${mode}&category=${category}`)}
        >
          <Text style={styles.startText}>Start Session →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.surface2, alignItems: "center", justifyContent: "center" },
  langFlag: { fontSize: 28 },
  langName: { fontSize: 20, fontWeight: "900" },
  scroll: { padding: 20, gap: 16 },
  sectionLabel: { fontSize: 12, fontWeight: "800", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  modeGrid: { flexDirection: "row", gap: 10 },
  modeCard: {
    flex: 1, padding: 14, borderRadius: 18, borderWidth: 2,
    alignItems: "center", gap: 4,
  },
  modeIcon: { fontSize: 28 },
  modeLabel: { fontSize: 13, fontWeight: "900" },
  modeDesc: { fontSize: 10, color: COLORS.textMuted, textAlign: "center" },
  catWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  catText: { fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  startBtn: { marginTop: 8, borderRadius: 20, paddingVertical: 18, alignItems: "center" },
  startText: { color: "#fff", fontWeight: "900", fontSize: 18 },
});
