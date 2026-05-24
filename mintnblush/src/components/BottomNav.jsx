import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { COLORS } from "../constants/theme";

const NAV_ITEMS = [
  { label: "Home", paths: ["dashboard"], route: "/dashboard" },
  { label: "Explore", paths: ["explore", "destination"], route: "/explore" },
  { label: "Plans", paths: ["plans", "budget"], route: "/plans" },
];

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (paths) => paths.some((p) => pathname?.includes(p));

  return (
    <View style={styles.bottomNav}>
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.paths);
        return (
          <TouchableOpacity
            key={item.label}
            style={styles.navItem}
            onPress={() => router.push(item.route)}
          >
            <Text style={active ? styles.activeNav : styles.navText}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 85,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  navItem: { alignItems: "center" },
  activeNav: { fontSize: 13, fontWeight: "700", color: COLORS.secondary },
  navText: { fontSize: 13, color: "#999" },
});
