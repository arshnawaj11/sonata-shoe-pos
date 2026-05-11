<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'barcode',
        'brand',
        'category',
        'cost_price',
        'selling_price',
        'image',
    ];

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }
}