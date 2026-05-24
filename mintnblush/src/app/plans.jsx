import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { COLORS, formatPeso } from "../constants/theme";
import { getPlanImage } from "../constants/destinations";
import { useTravel } from "../context/TravelContext";
import BottomNav from "../components/BottomNav";

export default function Plans() {
  const router = useRouter();
  const { plans, deletePlan, getPlanStats } = useTravel();
  const [search, setSearch] = useState("");

  const filtered = plans.filter((p) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      p.country?.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q) ||
      p.title?.toLowerCase().includes(q)
    );
  });

  const handleDelete = (plan) => {
    Alert.alert(
      "Delete plan",
      `Remove "${plan.title || plan.city}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePlan(plan.id);
            } catch (err) {
              Alert.alert("Delete failed", err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Saved Plans</Text>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            placeholder="Search destinations..."
            placeholderTextColor="#888"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
          <Text style={styles.filterIcon}>⚙</Text>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No plans yet</Text>
            <Text style={styles.emptySub}>
              Use Plan a Trip on Home to start your adventure
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push("/plan-form")}
            >
              <Text style={styles.emptyBtnText}>Create a Plan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((plan) => {
            const stats = getPlanStats(plan);
            const pct =
              stats.budget > 0
                ? Math.min(Math.round((stats.spent / stats.budget) * 100), 100)
                : 0;

            return (
              <View key={plan.id} style={styles.card}>
                <TouchableOpacity
                  onPress={() => router.push(`/budget/${plan.id}`)}
                >
                  <Image
                    source={{ uri: getPlanImage(plan) }}
                    style={styles.cardImage}
                  />
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() =>
                        router.push({
                          pathname: "/plan-form",
                          params: { editId: plan.id },
                        })
                      }
                    >
                      <Text>✎</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleDelete(plan)}
                    >
                      <Text>🗑</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>

                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={styles.cardTitle}>
                      {plan.title || `${plan.city}, ${plan.country}`}
                    </Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {plan.status || "Draft"}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardDates}>
                    {plan.departureDate} — {plan.returnDate}
                  </Text>
                  <Text style={styles.cardBudget}>
                    {formatPeso(plan.budget, { decimals: 0 })} budget
                  </Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[styles.progressFill, { width: `${pct}%` }]}
                    />
                  </View>
                  <Text style={styles.progressLabel}>
                    {pct}% of budget allocated
                  </Text>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/plan-form")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light, paddingTop: 60 },
  header: {
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 22, fontWeight: "700", color: COLORS.neutral },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 18,
    fontSize: 15,
    color: COLORS.neutral,
  },
  filterIcon: { fontSize: 22, color: COLORS.tertiary },
  card: {
    marginHorizontal: 20,
    marginTop: 18,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    overflow: "hidden",
  },
  cardImage: { width: "100%", height: 160 },
  cardActions: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardBody: { padding: 18 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 20, fontWeight: "700", color: COLORS.neutral, flex: 1 },
  badge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: "600", color: COLORS.tertiary },
  cardDates: { marginTop: 6, fontSize: 13, color: COLORS.muted },
  cardBudget: { marginTop: 4, fontSize: 14, fontWeight: "600", color: COLORS.neutral },
  progressTrack: {
    marginTop: 12,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: COLORS.tertiary },
  progressLabel: { marginTop: 6, fontSize: 12, color: COLORS.muted },
  empty: { alignItems: "center", marginTop: 60, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 22, fontWeight: "700", color: COLORS.neutral },
  emptySub: { marginTop: 8, fontSize: 14, color: COLORS.muted, textAlign: "center" },
  emptyBtn: {
    marginTop: 24,
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
  },
  emptyBtnText: { color: COLORS.white, fontWeight: "700" },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 100,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.tertiary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  fabText: { color: COLORS.white, fontSize: 32, fontWeight: "700" },
});
