import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../constants/theme";
import { searchDestinations } from "../constants/destinations";
import BottomNav from "../components/BottomNav";

export default function Explore() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchDestinations(query), [query]);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Where will your next{"\n"}adventure take you?</Text>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            placeholder="Search cities..."
            placeholderTextColor="#888"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
          />
          <TouchableOpacity style={styles.findBtn}>
            <Text style={styles.findBtnText}>Find</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Destinations</Text>

        {results.map((country) => (
          <TouchableOpacity
            key={country.id}
            style={styles.destCard}
            onPress={() => router.push(`/destination/${country.id}`)}
          >
            <Image source={{ uri: country.image }} style={styles.destImage} />
            <View style={styles.destOverlay}>
              <View style={styles.trendingBadge}>
                <Text style={styles.trendingText}>EXPLORE</Text>
              </View>
              <Text style={styles.destName}>{country.name}</Text>
              <Text style={styles.destTagline}>{country.tagline}</Text>
              {country.matchedCity && (
                <Text style={styles.matchedCity}>City: {country.matchedCity}</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light, paddingTop: 60 },
  header: { paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: "700", color: COLORS.neutral, lineHeight: 36 },
  searchRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 10,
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
  findBtn: {
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: 22,
    borderRadius: 16,
    justifyContent: "center",
  },
  findBtnText: { color: COLORS.white, fontWeight: "700" },
  sectionTitle: {
    marginTop: 28,
    marginHorizontal: 20,
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.muted,
  },
  destCard: {
    marginHorizontal: 20,
    marginTop: 16,
    height: 200,
    borderRadius: 24,
    overflow: "hidden",
  },
  destImage: { width: "100%", height: "100%" },
  destOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    padding: 18,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  trendingBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  trendingText: { fontSize: 10, fontWeight: "700", color: COLORS.tertiary },
  destName: { fontSize: 26, fontWeight: "700", color: COLORS.white },
  destTagline: { marginTop: 4, fontSize: 13, color: "rgba(255,255,255,0.9)" },
  matchedCity: { marginTop: 4, fontSize: 12, color: COLORS.secondary, fontWeight: "600" },
});
