import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { COLORS, LANGUAGES } from "../../lib/colors";

const API = Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:5173";

interface Word {
  id: number;
  word: string;
  translation: string;
  transliteration?: string | null;
  category: string;
  languageCode: string;
}

export default function SessionScreen() {
  const { lang } = useLocalSearchParams<{ lang: string }>();
  const router = useRouter();
  const params = useLocalSearchParams();
  const mode = (params.mode as string) ?? "flashcard";
  const category = (params.category as string) ?? "all";
  const language = LANGUAGES.find(l => l.code === lang);

  const [words, setWords] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [xpEarned, setXpEarned] = useState(0);
  const savedRef = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams({ languageCode: lang!, ...(category !== "all" ? { category } : {}), limit: "15" });
    fetch(`${API}api/vocabulary?${q}`)
      .then(r => r.json())
      .then(d => {
        const shuffled = ([...d.words] as Word[]).sort(() => Math.random() - 0.5).slice(0, 15);
        setWords(shuffled);
        setLoading(false);
      });
  }, []);

  const word = words[index];

  async function advance(wasCorrect: boolean) {
    const newCorrect = wasCorrect ? correct + 1 : correct;
    if (wasCorrect) setCorrect(c => c + 1);
    const isLast = index + 1 >= words.length;
    setFlipped(false);
    if (isLast) {
      if (!savedRef.current) {
        savedRef.current = true;
        try {
          const res = await fetch(`${API}api/sessions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              languageCode: lang,
              mode,
              totalCards: words.length,
              correctCards: newCorrect,
              durationSeconds: 60,
            }),
          });
          const d = await res.json() as { xpEarned?: number };
          setXpEarned(d.xpEarned ?? 0);
        } catch {}
      }
      setDone(true);
    } else {
      setIndex(i => i + 1);
    }
  }

  if (!language) return null;
  const { color, flag, name } = language;

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 40 }}>{flag}</Text>
        <ActivityIndicator color={color} style={{ marginTop: 12 }} />
      </View>
    );
  }

  if (done) {
    const accuracy = words.length > 0 ? Math.round((correct / words.length) * 100) : 0;
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: COLORS.bg }]}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.resultScroll}>
          <Text style={styles.trophy}>{accuracy >= 90 ? "🏆" : accuracy >= 60 ? "🎯" : "📚"}</Text>
          <Text style={styles.resultTitle}>{accuracy >= 90 ? "Excellent!" : accuracy >= 60 ? "Great job!" : "Keep going!"}</Text>
          <Text style={styles.resultSub}>{name} session complete</Text>

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { borderColor: COLORS.green + "33" }]}>
              <Text style={[styles.statVal, { color: COLORS.green }]}>{correct}/{words.length}</Text>
              <Text style={styles.statLab}>Correct</Text>
            </View>
            <View style={[styles.statCard, { borderColor: color + "33" }]}>
              <Text style={[styles.statVal, { color }]}>+{xpEarned}</Text>
              <Text style={styles.statLab}>XP</Text>
            </View>
            <View style={[styles.statCard, { borderColor: COLORS.yellow + "33" }]}>
              <Text style={[styles.statVal, { color: COLORS.yellow }]}>{accuracy}%</Text>
              <Text style={styles.statLab}>Accuracy</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: color }]}
            onPress={() => { savedRef.current = false; setIndex(0); setCorrect(0); setDone(false); setWords(ws => [...ws].sort(() => Math.random() - 0.5)); }}
          >
            <Text style={styles.btnText}>Practice Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: COLORS.surface2, marginTop: 8 }]}
            onPress={() => router.push(`/learn/${lang}`)}
          >
            <Text style={[styles.btnText, { color: COLORS.textMuted }]}>Back to {name}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace("/")}>
            <Text style={{ color: COLORS.textMuted, textAlign: "center", marginTop: 12, fontSize: 13 }}>Go to Dashboard</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!word) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: COLORS.bg }]}>
      <StatusBar style="light" />
      {/* Progress header */}
      <View style={styles.progressHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={{ color: COLORS.textMuted, fontWeight: "700", fontSize: 16 }}>✕</Text>
        </TouchableOpacity>
        <View style={styles.progressBarWrap}>
          <View style={[styles.progressBar, { width: `${Math.round((index / words.length) * 100)}%` as any, backgroundColor: color }]} />
        </View>
        <Text style={styles.countText}>{index + 1}/{words.length}</Text>
      </View>

      {/* Card */}
      <View style={styles.cardArea}>
        <TouchableOpacity
          style={[styles.card, { borderColor: color + "55", backgroundColor: color + "18" }]}
          onPress={() => setFlipped(f => !f)}
          activeOpacity={0.8}
        >
          <Text style={styles.cardHint}>{flipped ? "Answer" : "English"}</Text>
          <Text style={styles.cardWord}>{flipped ? word.word : word.translation}</Text>
          {flipped && word.transliteration && (
            <Text style={styles.cardTranslit}>{word.transliteration}</Text>
          )}
          {!flipped && (
            <Text style={styles.tapHint}>Tap to reveal</Text>
          )}
        </TouchableOpacity>

        {/* Buttons */}
        {flipped ? (
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS.red + "22", borderColor: COLORS.red + "44" }]}
              onPress={() => advance(false)}
            >
              <Text style={[styles.actionBtnText, { color: COLORS.red }]}>✗ Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS.green + "22", borderColor: COLORS.green + "44" }]}
              onPress={() => advance(true)}
            >
              <Text style={[styles.actionBtnText, { color: COLORS.green }]}>✓ Got it!</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.flipHint}>Tap the card to flip</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  backBtn: { width: 36, height: 36, backgroundColor: COLORS.surface2, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  progressBarWrap: { flex: 1, height: 8, backgroundColor: COLORS.surface2, borderRadius: 4, overflow: "hidden" },
  progressBar: { height: 8, borderRadius: 4 },
  countText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  cardArea: { flex: 1, padding: 20, alignItems: "center", justifyContent: "center", gap: 20 },
  card: {
    width: "100%", borderRadius: 24, borderWidth: 2, padding: 36,
    alignItems: "center", gap: 12, minHeight: 240, justifyContent: "center",
  },
  cardHint: { fontSize: 11, fontWeight: "800", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  cardWord: { fontSize: 32, fontWeight: "900", color: COLORS.text, textAlign: "center" },
  cardTranslit: { fontSize: 16, color: COLORS.textMuted, fontStyle: "italic" },
  tapHint: { fontSize: 13, color: COLORS.textMuted },
  btnRow: { flexDirection: "row", gap: 12, width: "100%" },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 18, borderWidth: 2, alignItems: "center" },
  actionBtnText: { fontSize: 16, fontWeight: "900" },
  flipHint: { color: COLORS.textMuted, fontSize: 13 },
  resultScroll: { padding: 24, alignItems: "center", gap: 16, paddingTop: 48 },
  trophy: { fontSize: 64 },
  resultTitle: { fontSize: 28, fontWeight: "900", color: COLORS.text },
  resultSub: { fontSize: 14, color: COLORS.textMuted },
  statsRow: { flexDirection: "row", gap: 10, width: "100%" },
  statCard: { flex: 1, padding: 16, backgroundColor: COLORS.surface, borderRadius: 18, borderWidth: 1, alignItems: "center" },
  statVal: { fontSize: 20, fontWeight: "900" },
  statLab: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  btn: { width: "100%", paddingVertical: 16, borderRadius: 20, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 16 },
});
