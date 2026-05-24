<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\TravelPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TravelPlanController extends Controller
{
    public function index(): JsonResponse
    {
        $plans = TravelPlan::with('expenses')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (TravelPlan $plan) => $this->formatPlan($plan));

        return response()->json($plans);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'country' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'title' => 'nullable|string|max:255',
            'departureDate' => 'nullable|string|max:255',
            'returnDate' => 'nullable|string|max:255',
            'budget' => 'required|numeric|min:0',
            'tripType' => 'nullable|string|max:255',
            'status' => 'nullable|string|max:255',
            'image' => 'nullable|string',
        ]);

        $plan = TravelPlan::create([
            'country' => $data['country'],
            'city' => $data['city'],
            'title' => $data['title'] ?? null,
            'departure_date' => $data['departureDate'] ?? null,
            'return_date' => $data['returnDate'] ?? null,
            'budget' => $data['budget'],
            'trip_type' => $data['tripType'] ?? null,
            'status' => $data['status'] ?? 'upcoming',
            'image' => $data['image'] ?? null,
        ]);

        return response()->json($this->formatPlan($plan->load('expenses')), 201);
    }

    public function show(TravelPlan $travelPlan): JsonResponse
    {
        return response()->json($this->formatPlan($travelPlan->load('expenses')));
    }

    public function update(Request $request, TravelPlan $travelPlan): JsonResponse
    {
        $data = $request->validate([
            'country' => 'sometimes|string|max:255',
            'city' => 'sometimes|string|max:255',
            'title' => 'nullable|string|max:255',
            'departureDate' => 'nullable|string|max:255',
            'returnDate' => 'nullable|string|max:255',
            'budget' => 'sometimes|numeric|min:0',
            'tripType' => 'nullable|string|max:255',
            'status' => 'nullable|string|max:255',
            'image' => 'nullable|string',
        ]);

        $travelPlan->update([
            'country' => $data['country'] ?? $travelPlan->country,
            'city' => $data['city'] ?? $travelPlan->city,
            'title' => $data['title'] ?? $travelPlan->title,
            'departure_date' => $data['departureDate'] ?? $travelPlan->departure_date,
            'return_date' => $data['returnDate'] ?? $travelPlan->return_date,
            'budget' => $data['budget'] ?? $travelPlan->budget,
            'trip_type' => $data['tripType'] ?? $travelPlan->trip_type,
            'status' => $data['status'] ?? $travelPlan->status,
            'image' => $data['image'] ?? $travelPlan->image,
        ]);

        return response()->json($this->formatPlan($travelPlan->fresh('expenses')));
    }

    public function destroy(TravelPlan $travelPlan): JsonResponse
    {
        $travelPlan->delete();

        return response()->json(['message' => 'Deleted']);
    }

    public function storeExpense(Request $request, TravelPlan $travelPlan): JsonResponse
    {
        $data = $request->validate([
            'category' => 'required|in:flight,stay,food',
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01',
        ]);

        Expense::create([
            'travel_plan_id' => $travelPlan->id,
            'category' => $data['category'],
            'description' => $data['description'],
            'amount' => $data['amount'],
        ]);

        return response()->json($this->formatPlan($travelPlan->fresh('expenses')), 201);
    }

    private function formatPlan(TravelPlan $plan): array
    {
        return [
            'id' => (string) $plan->id,
            'country' => $plan->country,
            'city' => $plan->city,
            'title' => $plan->title,
            'departureDate' => $plan->departure_date,
            'returnDate' => $plan->return_date,
            'budget' => (float) $plan->budget,
            'tripType' => $plan->trip_type,
            'status' => $plan->status,
            'image' => $plan->image,
            'createdAt' => $plan->created_at?->toISOString(),
            'expenses' => $plan->expenses
                ->sortByDesc('created_at')
                ->values()
                ->map(fn (Expense $expense) => [
                    'id' => (string) $expense->id,
                    'category' => $expense->category,
                    'description' => $expense->description,
                    'amount' => (float) $expense->amount,
                    'createdAt' => $expense->created_at?->toISOString(),
                ])
                ->all(),
        ];
    }
}
