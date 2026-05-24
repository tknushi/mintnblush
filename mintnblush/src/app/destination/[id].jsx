import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { COLORS, formatPeso } from "../../constants/theme";
import { getCountryById } from "../../constants/destinations";

export default function DestinationDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const country = getCountryById(id);

  if (!country) {
    return (
      <View style={styles.container}>
        <Text>Destination not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: country.image }} style={styles.hero} />
        <View style={styles.tagRow}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{country.name}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.title}>{country.name}</Text>
          <Text style={styles.tagline}>{country.tagline}</Text>
          <Text style={styles.description}>{country.description}</Text>

          <Text style={styles.sectionTitle}>Popular Cities</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.cityRow}>
              {country.cities.map((city) => (
                <TouchableOpacity
                  key={city}
                  style={styles.cityChip}
                  onPress={() =>
                    router.push({
                      pathname: "/plan-form",
                      params: { countryId: country.id, city },
                    })
                  }
                >
                  <Text style={styles.cityChipText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.sectionTitle}>Curated Experiences</Text>
          {[
            {
              name: "Guided City Tour",
              price: 45,
              image:
                "https://images.unsplash.com/photo-1526778548025-fa2f288cd84f?q=80&w=400&auto=format&fit=crop",
            },
            {
              name: "Local Food Tasting",
              price: 35,
              image:
                "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=400&auto=format&fit=crop",
            },
            {
              name: "Sunset Experience",
              price: 80,
              image:
                "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=400&auto=format&fit=crop",
            },
          ].map((exp) => (
            <View key={exp.name} style={styles.experienceRow}>
              <Image source={{ uri: exp.image }} style={styles.expThumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.expName}>{exp.name}</Text>
                <Text style={styles.expSub}>Per person</Text>
              </View>
              <Text style={styles.expPrice}>{formatPeso(exp.price, { decimals: 0 })}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.priceLabel}>From {formatPeso(country.pricePerNight, { decimals: 0 })}/night</Text>
          <Text style={styles.bestTime}>Best time: {country.bestTime}</Text>
        </View>
        <View style={styles.footerBtns}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() =>
              router.push({
                pathname: "/plan-form",
                params: { countryId: country.id },
              })
            }
          >
            <Text style={styles.primaryBtnText}>Add to Plan</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light },
  hero: { width: "100%", height: 280 },
  tagRow: { position: "absolute", top: 60, left: 20 },
  tag: {
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  tagText: { fontWeight: "600", color: COLORS.neutral },
  backBtn: { position: "absolute", top: 56, right: 20 },
  backText: { color: COLORS.white, fontWeight: "700", fontSize: 16 },
  content: { padding: 20, marginTop: -20 },
  title: { fontSize: 28, fontWeight: "700", color: COLORS.neutral },
  tagline: { marginTop: 6, fontSize: 15, color: COLORS.secondary, fontWeight: "600" },
  description: { marginTop: 14, fontSize: 14, lineHeight: 22, color: COLORS.muted },
  sectionTitle: {
    marginTop: 28,
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.neutral,
  },
  cityRow: {
    flexDirection: "row",
    marginTop: 12,
    paddingRight: 20,
    gap: 8,
  },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.white,
  },
  cityChipText: { fontSize: 14, fontWeight: "600", color: COLORS.neutral },
  experienceRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
  },
  expThumb: {
    width: 48,
    height: 48,
    borderRadius: 14,
    marginRight: 12,
  },
  expName: { fontWeight: "700", color: COLORS.neutral },
  expSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  expPrice: { fontWeight: "700", color: COLORS.tertiary },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: COLORS.white,
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 10,
  },
  priceLabel: { fontSize: 16, fontWeight: "700", color: COLORS.neutral },
  bestTime: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  footerBtns: { marginTop: 12 },
  primaryBtn: {
    backgroundColor: COLORS.tertiary,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 16 },
});
