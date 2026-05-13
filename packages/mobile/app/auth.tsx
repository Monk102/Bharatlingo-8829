import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { authClient } from "../lib/auth";
import { COLORS } from "../lib/colors";

export default function AuthScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!email || !password) { setError("Fill in all fields"); return; }
    setError("");
    setLoading(true);
    try {
      if (tab === "register") {
        const result = await authClient.signUp.email({ email, password, name });
        if (result.error) throw new Error(result.error.message);
      } else {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message);
      }
      router.replace("/");
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoRow}>
          <Text style={styles.logoEmoji}>🗣️</Text>
          <Text style={styles.logoText}>LinguaXP</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === "login" && styles.tabActive]}
            onPress={() => setTab("login")}
          >
            <Text style={[styles.tabText, tab === "login" && styles.tabTextActive]}>Log In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === "register" && styles.tabActive]}
            onPress={() => setTab("register")}
          >
            <Text style={[styles.tabText, tab === "register" && styles.tabTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Fields */}
        {tab === "register" && (
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        )}
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={COLORS.textMuted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={COLORS.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={styles.btn}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnText}>{tab === "login" ? "Log In" : "Create Account"}</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setTab(tab === "login" ? "register" : "login")}>
          <Text style={styles.switchText}>
            {tab === "login" ? "New here? " : "Already have an account? "}
            <Text style={{ color: COLORS.primary, fontWeight: "800" }}>
              {tab === "login" ? "Sign up free" : "Log in"}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  logoEmoji: { fontSize: 36 },
  logoText: { fontSize: 28, fontWeight: "900", color: COLORS.primary },
  tabs: { flexDirection: "row", backgroundColor: COLORS.surface, borderRadius: 16, padding: 4, width: "100%" },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontWeight: "700", color: COLORS.textMuted, fontSize: 14 },
  tabTextActive: { color: "#fff" },
  input: {
    width: "100%", backgroundColor: COLORS.surface, borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 14, color: COLORS.text,
    fontWeight: "600", fontSize: 15, borderWidth: 1, borderColor: COLORS.border,
  },
  errorText: { color: COLORS.red, fontSize: 13, textAlign: "center" },
  btn: {
    width: "100%", backgroundColor: COLORS.primary, borderRadius: 20,
    paddingVertical: 16, alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 16 },
  switchText: { color: COLORS.textMuted, fontSize: 13, textAlign: "center" },
});
