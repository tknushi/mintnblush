export const COLORS = {
  primary: "#B9D394",
  secondary: "#F6B0BB",
  tertiary: "#2D4B2A",
  neutral: "#1A1C19",
  white: "#FFFFFF",
  light: "#F7F7F5",
  muted: "#777",
  border: "#E5E5E5",
};

export const EXPENSE_CATEGORIES = [
  { id: "flight", label: "Flights", icon: "✈" },
  { id: "stay", label: "Stay", icon: "🏨" },
  { id: "food", label: "Food", icon: "🍽" },
];

export function formatPeso(amount, options = {}) {
  const { decimals = 2 } = options;
  const n = Number(amount) || 0;
  const formatted = n.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `₱${formatted}`;
}
