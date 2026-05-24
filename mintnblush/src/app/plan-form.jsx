import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { COLORS } from "../constants/theme";
import { COUNTRIES } from "../constants/destinations";
import { useTravel } from "../context/TravelContext";

const TRIP_TYPES = ["Adventure", "Relaxation", "Culinary", "Cultural"];

export default function PlanForm() {
  const router = useRouter();
  const { editId, countryId, city: paramCity } = useLocalSearchParams();
  const { getPlan, createPlan, updatePlan } = useTravel();

  const existing = editId ? getPlan(editId) : null;
  const prefillCountry = countryId
    ? COUNTRIES.find((c) => c.id === countryId)
    : null;

  const [country, setCountry] = useState(
    existing?.country || prefillCountry?.name || ""
  );
  const [city, setCity] = useState(existing?.city || paramCity || "");
  const [departureDate, setDepartureDate] = useState(
    existing?.departureDate || ""
  );
  const [returnDate, setReturnDate] = useState(existing?.returnDate || "");
  const [budget, setBudget] = useState(
    existing?.budget ? String(existing.budget) : ""
  );
  const [tripType, setTripType] = useState(existing?.tripType || "Adventure");
  const [status, setStatus] = useState(existing?.status || "upcoming");
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const selectedCountry = COUNTRIES.find((c) => c.name === country);
  const heroImage =
    existing?.image || selectedCountry?.image || COUNTRIES[0].image;

  useEffect(() => {
    if (prefillCountry && !existing) {
      setCountry(prefillCountry.name);
    }
  }, [prefillCountry, existing]);

  const handleSave = async () => {
    if (!country.trim()) {
      Alert.alert("Missing destination", "Where will your next travel be?");
      return;
    }
    if (!city.trim()) {
      Alert.alert("Missing city", "Pick a city for your trip.");
      return;
    }
    if (!budget.trim() || isNaN(Number(budget)) || Number(budget) <= 0) {
      Alert.alert("Missing budget", "What is your travel budget?");
      return;
    }

    const payload = {
      country,
      city,
      title: `${city} Escape`,
      departureDate: departureDate || "TBD",
      returnDate: returnDate || "TBD",
      budget: Number(budget),
      tripType,
      status,
      image: selectedCountry?.image || heroImage,
    };

    try {
      if (existing) {
        await updatePlan(existing.id, payload);
      } else {
        await createPlan(payload);
      }
      router.replace("/plans");
    } catch (err) {
      Alert.alert(
        "Could not save to database",
        `${err.message}\n\nMake sure Laravel is running (php artisan serve --host=0.0.0.0) and the API URL is correct for your phone.`
      );
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Plan Your Next Adventure</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.heroWrap}>
          <Text style={styles.heroText}>
            {city ? `Dreaming of ${city}?` : "Where will you go?"}
          </Text>
        </View>

        <Text style={styles.label}>Where will your next travel be?</Text>
        <TouchableOpacity
          style={styles.selectField}
          onPress={() => setShowCountryPicker(!showCountryPicker)}
        >
          <Text style={country ? styles.selectValue : styles.placeholder}>
            {country || "Select a country"}
          </Text>
          <Text>▼</Text>
        </TouchableOpacity>

        {showCountryPicker && (
          <View style={styles.pickerList}>
            {COUNTRIES.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.pickerItem}
                onPress={() => {
                  setCountry(c.name);
                  setCity("");
                  setShowCountryPicker(false);
                }}
              >
                <Text style={styles.pickerText}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.label}>City</Text>
        {selectedCountry ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {selectedCountry.cities.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, city === c && styles.chipActive]}
                  onPress={() => setCity(c)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      city === c && styles.chipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        ) : (
          <TextInput
            style={styles.input}
            placeholder="Enter city name"
            placeholderTextColor="#888"
            value={city}
            onChangeText={setCity}
          />
        )}

        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={styles.label}>Departure Date</Text>
            <TextInput
              style={styles.input}
              placeholder="mm/dd/yy"
              placeholderTextColor="#888"
              value={departureDate}
              onChangeText={setDepartureDate}
            />
          </View>
          <View style={styles.dateField}>
            <Text style={styles.label}>Return Date</Text>
            <TextInput
              style={styles.input}
              placeholder="mm/dd/yy"
              placeholderTextColor="#888"
              value={returnDate}
              onChangeText={setReturnDate}
            />
          </View>
        </View>

        <Text style={styles.label}>What is your budget?</Text>
        <TextInput
          style={styles.input}
          placeholder="₱ 0.00"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={budget}
          onChangeText={setBudget}
        />
        <Text style={styles.hint}>
          We will help you track expenses against this goal.
        </Text>

        <Text style={styles.label}>Trip status</Text>
        <View style={styles.chipRow}>
          {["draft", "upcoming", "ongoing"].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, status === s && styles.chipActive]}
              onPress={() => setStatus(s)}
            >
              <Text
                style={[
                  styles.chipText,
                  status === s && styles.chipTextActive,
                ]}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Popular Trip Types</Text>
        <View style={styles.chipRow}>
          {TRIP_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, tripType === t && styles.chipActive]}
              onPress={() => setTripType(t)}
            >
              <Text
                style={[
                  styles.chipText,
                  tripType === t && styles.chipTextActive,
                ]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>✓  Save Plan</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light, paddingTop: 50 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  close: { fontSize: 22, color: COLORS.tertiary },
  headerTitle: { fontSize: 18, fontWeight: "700", color: COLORS.neutral },
  heroWrap: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 28,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  heroText: {
    fontSize: 36,
    fontWeight: "800",
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 44,
    textShadowColor: "rgba(45, 75, 42, 0.2)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
  },
  label: {
    marginTop: 20,
    marginHorizontal: 20,
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.neutral,
  },
  input: {
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: COLORS.white,
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 18,
    fontSize: 15,
    color: COLORS.neutral,
  },
  selectField: {
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: COLORS.white,
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectValue: { fontSize: 15, color: COLORS.neutral },
  placeholder: { fontSize: 15, color: "#888" },
  pickerList: {
    marginHorizontal: 20,
    marginTop: 4,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: "hidden",
  },
  pickerItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  pickerText: { fontSize: 15, color: COLORS.neutral },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginTop: 8,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.tertiary },
  chipText: { fontSize: 13, fontWeight: "600", color: COLORS.muted },
  chipTextActive: { color: COLORS.white },
  dateRow: { flexDirection: "row", paddingHorizontal: 20, gap: 12 },
  dateField: { flex: 1 },
  hint: { marginHorizontal: 20, marginTop: 6, fontSize: 12, color: COLORS.muted },
  saveBtn: {
    marginHorizontal: 20,
    marginTop: 28,
    backgroundColor: COLORS.tertiary,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtnText: { color: COLORS.white, fontSize: 17, fontWeight: "700" },
});
