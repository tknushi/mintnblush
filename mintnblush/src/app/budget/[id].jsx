import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { COLORS, EXPENSE_CATEGORIES, formatPeso } from "../../constants/theme";
import { useTravel } from "../../context/TravelContext";
import BottomNav from "../../components/BottomNav";

export default function BudgetScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getPlan, addExpense, getPlanStats } = useTravel();
  const plan = getPlan(id);

  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");

  if (!plan) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text>Plan not found</Text>
        <TouchableOpacity onPress={() => router.push("/plans")}>
          <Text style={{ color: COLORS.secondary, marginTop: 12 }}>Go to Plans</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const stats = getPlanStats(plan);
  const categoryBudgetShare = stats.budget / 3;

  const submitExpense = async (num) => {
    try {
      await addExpense(plan.id, { description, amount: num, category });
      resetForm();
    } catch (err) {
      Alert.alert("Could not save expense", err.message);
    }
  };

  const handleAddExpense = () => {
    const num = Number(amount);
    if (!description.trim()) {
      Alert.alert("Description required", "What did you spend on?");
      return;
    }
    if (!amount.trim() || isNaN(num) || num <= 0) {
      Alert.alert("Invalid amount", "Enter a valid expense amount.");
      return;
    }
    if (num > stats.left) {
      Alert.alert(
        "Over budget",
        `This exceeds your remaining ${formatPeso(stats.left)}. Add anyway?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Add", onPress: () => submitExpense(num) },
        ]
      );
      return;
    }
    submitExpense(num);
  };

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setCategory("food");
    setModalVisible(false);
  };

  const formatMoney = (n) => formatPeso(n);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Budget Tracker</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.overviewCard}>
          <Text style={styles.tripTitle}>
            {plan.title || `${plan.city}, ${plan.country}`}
          </Text>
          <Text style={styles.tripDates}>
            {plan.departureDate} — {plan.returnDate}
          </Text>
          <Text style={styles.usedText}>{stats.usedPercent}% of budget used</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statPill, { backgroundColor: COLORS.primary }]}>
            <Text style={styles.statLabel}>SPENT</Text>
            <Text style={styles.statValue}>{formatMoney(stats.spent)}</Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: COLORS.secondary }]}>
            <Text style={styles.statLabel}>LEFT</Text>
            <Text style={styles.statValue}>{formatMoney(stats.left)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Spending Categories</Text>
        {EXPENSE_CATEGORIES.map((cat) => {
          const spent = stats.byCategory[cat.id] || 0;
          const pct = categoryBudgetShare > 0
            ? Math.min(Math.round((spent / categoryBudgetShare) * 100), 100)
            : 0;

          return (
            <View key={cat.id} style={styles.categoryRow}>
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.catHeader}>
                  <Text style={styles.catLabel}>{cat.label}</Text>
                  <Text style={styles.catAmount}>{formatMoney(spent)}</Text>
                </View>
                <View style={styles.catTrack}>
                  <View style={[styles.catFill, { width: `${pct}%` }]} />
                </View>
              </View>
            </View>
          );
        })}

        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        {(plan.expenses || []).length === 0 ? (
          <Text style={styles.noExpenses}>
            No expenses yet. Tap + to log food, flights, or stay.
          </Text>
        ) : (
          (plan.expenses || []).map((exp) => {
            const cat = EXPENSE_CATEGORIES.find((c) => c.id === exp.category);
            return (
              <View key={exp.id} style={styles.expenseRow}>
                <View style={styles.expIcon}>
                  <Text>{cat?.icon || "•"}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.expDesc}>{exp.description}</Text>
                  <Text style={styles.expMeta}>
                    {cat?.label} · {new Date(exp.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.expAmount}>-{formatMoney(exp.amount)}</Text>
              </View>
            );
          })
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Expense</Text>

            <Text style={styles.modalLabel}>Category</Text>
            <View style={styles.chipRow}>
              {EXPENSE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, category === cat.id && styles.chipActive]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === cat.id && styles.chipTextActive,
                    ]}
                  >
                    {cat.icon} {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Description</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Coffee & Brunch"
              placeholderTextColor="#888"
              value={description}
              onChangeText={setDescription}
            />

            <Text style={styles.modalLabel}>Amount</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="₱ 0.00"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={styles.remainingHint}>
              {formatMoney(stats.left)} remaining of {formatMoney(stats.budget)}
            </Text>

            <TouchableOpacity style={styles.addBtn} onPress={handleAddExpense}>
              <Text style={styles.addBtnText}>Record Expense</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light, paddingTop: 60 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  back: { fontSize: 24, color: COLORS.tertiary },
  headerTitle: { fontSize: 20, fontWeight: "700", color: COLORS.neutral },
  overviewCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  tripTitle: { fontSize: 20, fontWeight: "700", color: COLORS.neutral },
  tripDates: { marginTop: 4, fontSize: 13, color: COLORS.muted },
  usedText: { marginTop: 10, fontSize: 14, fontWeight: "600", color: COLORS.tertiary },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 12,
  },
  statPill: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
  },
  statLabel: { fontSize: 11, fontWeight: "700", color: COLORS.neutral, letterSpacing: 1 },
  statValue: { marginTop: 6, fontSize: 22, fontWeight: "700", color: COLORS.neutral },
  sectionTitle: {
    marginTop: 28,
    marginHorizontal: 20,
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.neutral,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
  },
  catIcon: { fontSize: 22, marginRight: 12 },
  catHeader: { flexDirection: "row", justifyContent: "space-between" },
  catLabel: { fontWeight: "700", color: COLORS.neutral },
  catAmount: { fontWeight: "600", color: COLORS.tertiary },
  catTrack: {
    marginTop: 8,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 999,
    overflow: "hidden",
  },
  catFill: { height: "100%", backgroundColor: COLORS.primary },
  noExpenses: {
    marginHorizontal: 20,
    marginTop: 12,
    fontSize: 14,
    color: COLORS.muted,
    fontStyle: "italic",
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
  },
  expIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.light,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  expDesc: { fontWeight: "700", color: COLORS.neutral },
  expMeta: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  expAmount: { fontWeight: "700", color: COLORS.tertiary },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 22, fontWeight: "700", color: COLORS.neutral, marginBottom: 16 },
  modalLabel: { fontSize: 14, fontWeight: "600", color: COLORS.neutral, marginTop: 12 },
  modalInput: {
    marginTop: 8,
    backgroundColor: COLORS.light,
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: COLORS.neutral,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.light,
  },
  chipActive: { backgroundColor: COLORS.tertiary },
  chipText: { fontSize: 13, fontWeight: "600", color: COLORS.muted },
  chipTextActive: { color: COLORS.white },
  remainingHint: { marginTop: 12, fontSize: 13, color: COLORS.muted },
  addBtn: {
    marginTop: 20,
    backgroundColor: COLORS.tertiary,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 16 },
  cancelText: {
    textAlign: "center",
    marginTop: 14,
    color: COLORS.muted,
    fontWeight: "600",
  },
});
