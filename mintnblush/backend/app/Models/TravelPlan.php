<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TravelPlan extends Model
{
    protected $fillable = [
        'country',
        'city',
        'title',
        'departure_date',
        'return_date',
        'budget',
        'trip_type',
        'status',
        'image',
    ];

    protected $casts = [
        'budget' => 'float',
    ];

    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class);
    }
}
