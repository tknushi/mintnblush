<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('travel_plans') && ! Schema::hasColumn('travel_plans', 'country')) {
            Schema::table('travel_plans', function (Blueprint $table) {
                $table->string('country')->after('id');
                $table->string('city')->after('country');
                $table->string('title')->nullable()->after('city');
                $table->string('departure_date')->nullable()->after('title');
                $table->string('return_date')->nullable()->after('departure_date');
                $table->decimal('budget', 12, 2)->default(0)->after('return_date');
                $table->string('trip_type')->nullable()->after('budget');
                $table->string('status')->default('upcoming')->after('trip_type');
                $table->text('image')->nullable()->after('status');
            });
        }

        if (Schema::hasTable('expenses') && ! Schema::hasColumn('expenses', 'travel_plan_id')) {
            Schema::table('expenses', function (Blueprint $table) {
                $table->foreignId('travel_plan_id')->constrained()->cascadeOnDelete();
                $table->string('category')->after('travel_plan_id');
                $table->string('description')->after('category');
                $table->decimal('amount', 12, 2)->after('description');
            });
        }
    }

    public function down(): void
    {
        // Optional rollback omitted for safety on existing data.
    }
};
