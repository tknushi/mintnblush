import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { travelApi, API_BASE_URL } from "../services/api";

const STORAGE_KEY = "@traveleasy_plans_cache";

const TravelContext = createContext(null);

export function TravelProvider({ children }) {
  const [plans, setPlans] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [apiError, setApiError] = useState(null);

  const cachePlans = useCallback(async (nextPlans) => {
    setPlans(nextPlans);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlans));
  }, []);

  const loadPlans = useCallback(async () => {
    setApiError(null);
    try {
      await travelApi.health();
      const fromApi = await travelApi.getPlans();
      await cachePlans(fromApi);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      setApiError(err.message || "Cannot reach server");
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setPlans(JSON.parse(raw));
    } finally {
      setLoaded(true);
    }
  }, [cachePlans]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const createPlan = useCallback(
    async (planData) => {
      const payload = {
        country: planData.country,
        city: planData.city,
        title: planData.title,
        departureDate: planData.departureDate,
        returnDate: planData.returnDate,
        budget: planData.budget,
        tripType: planData.tripType,
        status: planData.status,
        image: planData.image,
      };

      try {
        const plan = await travelApi.createPlan(payload);
        setPlans((prev) => {
          const next = [plan, ...prev.filter((p) => p.id !== plan.id)];
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });
        setApiConnected(true);
        setApiError(null);
        return plan;
      } catch (err) {
        setApiError(err.message);
        throw err;
      }
    },
    []
  );

  const updatePlan = useCallback(
    async (id, updates) => {
      const payload = {
        country: updates.country,
        city: updates.city,
        title: updates.title,
        departureDate: updates.departureDate,
        returnDate: updates.returnDate,
        budget: updates.budget,
        tripType: updates.tripType,
        status: updates.status,
        image: updates.image,
      };

      try {
        const plan = await travelApi.updatePlan(id, payload);
        const next = plans.map((p) => (p.id === id ? plan : p));
        await cachePlans(next);
        setApiConnected(true);
        setApiError(null);
      } catch (err) {
        setApiError(err.message);
        throw err;
      }
    },
    [plans, cachePlans]
  );

  const deletePlan = useCallback(
    async (id) => {
      try {
        await travelApi.deletePlan(id);
        const next = plans.filter((p) => p.id !== id);
        await cachePlans(next);
        setApiConnected(true);
        setApiError(null);
      } catch (err) {
        setApiError(err.message);
        throw err;
      }
    },
    [plans, cachePlans]
  );

  const getPlan = useCallback((id) => plans.find((p) => p.id === id), [plans]);

  const addExpense = useCallback(
    async (planId, expense) => {
      try {
        const plan = await travelApi.addExpense(planId, expense);
        const next = plans.map((p) => (p.id === planId ? plan : p));
        await cachePlans(next);
        setApiConnected(true);
        setApiError(null);
      } catch (err) {
        setApiError(err.message);
        throw err;
      }
    },
    [plans, cachePlans]
  );

  const getPlanStats = useCallback((plan) => {
    const spent = (plan.expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const budget = Number(plan.budget || 0);
    const left = Math.max(budget - spent, 0);
    const usedPercent = budget > 0 ? Math.min(Math.round((spent / budget) * 100), 100) : 0;

    const byCategory = { flight: 0, stay: 0, food: 0 };
    (plan.expenses || []).forEach((e) => {
      if (byCategory[e.category] !== undefined) {
        byCategory[e.category] += Number(e.amount || 0);
      }
    });

    return { spent, left, budget, usedPercent, byCategory };
  }, []);

  const upcomingCount = plans.filter(
    (p) => p.status === "upcoming" || p.status === "ongoing"
  ).length;

  return (
    <TravelContext.Provider
      value={{
        plans,
        loaded,
        apiConnected,
        apiError,
        apiBaseUrl: API_BASE_URL,
        refreshPlans: loadPlans,
        upcomingCount,
        createPlan,
        updatePlan,
        deletePlan,
        getPlan,
        addExpense,
        getPlanStats,
      }}
    >
      {children}
    </TravelContext.Provider>
  );
}

export function useTravel() {
  const ctx = useContext(TravelContext);
  if (!ctx) throw new Error("useTravel must be used within TravelProvider");
  return ctx;
}
