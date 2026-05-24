<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('travel_plans', function (Blueprint $table) {
            $table->id();
            $table->string('country');
            $table->string('city');
            $table->string('title')->nullable();
            $table->string('departure_date')->nullable();
            $table->string('return_date')->nullable();
            $table->decimal('budget', 12, 2)->default(0);
            $table->string('trip_type')->nullable();
            $table->string('status')->default('upcoming');
            $table->text('image')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('travel_plans');
    }
};
