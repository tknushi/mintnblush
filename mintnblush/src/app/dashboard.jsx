import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { COLORS, formatPeso } from "../constants/theme";
import { COUNTRIES } from "../constants/destinations";
import { useTravel } from "../context/TravelContext";
import BottomNav from "../components/BottomNav";

export default function Dashboard() {
  const router = useRouter();
  const { plans, upcomingCount, getPlanStats, apiConnected, apiError } = useTravel();

  const activePlan = plans.find((p) => p.status === "ongoing") || plans[0];
  const activeStats = activePlan ? getPlanStats(activePlan) : null;

  const totalBudget = plans.reduce((s, p) => s + Number(p.budget || 0), 0);
  const totalSpent = plans.reduce((s, p) => s + getPlanStats(p).spent, 0);
  const overallPct =
    totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Image
            source={require("mintnblush/assets/images/mnb.png")}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Image
            source={require("mintnblush/assets/images/toky.png")}
            style={styles.avatar}
          />
        </View>

        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>Welcomtch!</Text>
          <Text style={styles.subGreeting}>
            So asa ta? 
          </Text>
          {!apiConnected && apiError ? (
            <Text style={styles.apiWarning}>
              Database offline: {apiError}
            </Text>
          ) : apiConnected ? (
            <Text style={styles.apiOk}>Connected to MySQL</Text>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => router.push("/explore")}
        >
          <Image
            source={require("mintnblush/assets/images/palm.png")}
            style={styles.heroImage}
          />
          <View style={styles.overlay}>
            <View style={styles.heroBottom}>
              <Text style={styles.heroTitle}>Explore Destinations</Text>
              <Text style={styles.heroArrow}>→</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/plan-form")}
          >
            <View style={[styles.iconCircle, { backgroundColor: COLORS.secondary }]}>
              <Text style={styles.iconText}>+</Text>
            </View>
            <Text style={styles.actionTitle}>Plan a Trip</Text>
            <Text style={styles.actionSub}>Start fresh</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/plans")}
          >
            <View style={[styles.iconCircle, { backgroundColor: COLORS.primary }]}>
              <Text style={styles.iconText}>◎</Text>
            </View>
            <Text style={styles.actionTitle}>Saved Trips</Text>
            <Text style={styles.actionSub}>
              {upcomingCount} upcoming
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.budgetCard}
          onPress={() =>
            activePlan
              ? router.push(`/budget/${activePlan.id}`)
              : router.push("/plans")
          }
        >
          <View style={[styles.iconCircle, { backgroundColor: COLORS.primary }]}>
            <Text style={styles.iconText}>₱</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.budgetTitle}>Budget Tracker</Text>
            <Text style={styles.budgetSub}>
              {activePlan
                ? `${activeStats.usedPercent}% used · ${formatPeso(activeStats.left, { decimals: 0 })} left`
                : totalBudget > 0
                  ? `Stay within ${formatPeso(totalBudget, { decimals: 0 })} limit`
                  : "Create a plan to track spending"}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${overallPct}%` }]} />
          </View>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Countries</Text>
          <TouchableOpacity onPress={() => router.push("/explore")}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {COUNTRIES.map((country) => (
            <TouchableOpacity
              key={country.id}
              style={styles.tripCard}
              onPress={() => router.push(`/destination/${country.id}`)}
            >
              <Image source={{ uri: country.image }} style={styles.tripImage} />
              <View style={styles.tripContent}>
                <Text style={styles.tripPlace}>{country.name}</Text>
                <Text style={styles.tripDate}>{country.cities[0]} · + more</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ height: 100 }} />
      </ScrollView>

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
  headerLogo: { width: 200, height: 90, flex: 1 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  greetingContainer: { paddingHorizontal: 20, marginTop: 10 },
  greeting: { fontSize: 32, fontWeight: "700", color: COLORS.neutral },
  subGreeting: { marginTop: 6, fontSize: 14, color: "#666" },
  apiWarning: { marginTop: 10, fontSize: 12, color: "#c0392b" },
  apiOk: { marginTop: 10, fontSize: 12, color: COLORS.tertiary, fontWeight: "600" },
  heroCard: {
    marginTop: 20,
    marginHorizontal: 20,
    height: 180,
    borderRadius: 24,
    overflow: "hidden",
  },
  heroImage: { width: "100%", height: "100%" },
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: "600", color: COLORS.neutral },
  heroBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroTitle: { color: COLORS.white, fontSize: 24, fontWeight: "700", flex: 1 },
  heroArrow: { color: COLORS.white, fontSize: 28, fontWeight: "700" },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
  },
  actionCard: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: { fontSize: 20, fontWeight: "700", color: COLORS.neutral },
  actionTitle: { marginTop: 18, fontSize: 18, fontWeight: "700", color: COLORS.neutral },
  actionSub: { marginTop: 4, fontSize: 13, color: "#777" },
  budgetCard: {
    marginTop: 18,
    marginHorizontal: 20,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  budgetTitle: { fontSize: 16, fontWeight: "700", color: COLORS.neutral },
  budgetSub: { marginTop: 4, fontSize: 12, color: "#777" },
  progressBar: {
    width: 80,
    height: 8,
    backgroundColor: "#E5E5E5",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: COLORS.tertiary },
  sectionHeader: {
    marginTop: 28,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 22, fontWeight: "700", color: COLORS.neutral },
  seeAll: { color: COLORS.secondary, fontWeight: "600" },
  tripCard: {
    width: 160,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    overflow: "hidden",
    marginLeft: 20,
    marginTop: 18,
  },
  tripImage: { width: "100%", height: 120 },
  tripContent: { padding: 14 },
  tripPlace: { fontSize: 16, fontWeight: "700", color: COLORS.neutral },
  tripDate: { marginTop: 4, color: "#777", fontSize: 12 },
});
