<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;

class ProductController extends Controller
{
    // GET PRODUCTS WITH VARIANTS
    public function index()
    {
        return Product::with('variants')->latest()->get();
    }

    // STORE PRODUCT WITH VARIANTS
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'barcode' => 'nullable|string|max:255',
            'brand' => 'nullable|string|max:255',
            'category' => 'required|string|max:255',
            'cost_price' => 'nullable|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'variants' => 'nullable|array',
            'variants.*.color' => 'nullable|string|max:255',
            'variants.*.size' => 'nullable|string|max:255',
            'variants.*.stock' => 'nullable|integer|min:0',
            'variants.*.sku' => 'nullable|string|max:255',
        ]);

        $product = Product::create([
            'name' => $request->name,
            'barcode' => $request->barcode,
            'brand' => $request->brand,
            'category' => $request->category,
            'cost_price' => $request->cost_price ?? 0,
            'selling_price' => $request->selling_price,
        ]);

        if ($request->has('variants')) {
            foreach ($request->variants as $variant) {
                if (
                    !empty($variant['color']) ||
                    !empty($variant['size']) ||
                    !empty($variant['stock']) ||
                    !empty($variant['sku'])
                ) {
                    $product->variants()->create([
                        'color' => $variant['color'] ?? null,
                        'size' => $variant['size'] ?? null,
                        'stock' => $variant['stock'] ?? 0,
                        'sku' => $variant['sku'] ?? null,
                    ]);
                }
            }
        }

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product->load('variants')
        ]);
    }

    // UPDATE PRODUCT WITH VARIANTS
    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'barcode' => 'nullable|string|max:255',
            'brand' => 'nullable|string|max:255',
            'category' => 'required|string|max:255',
            'cost_price' => 'nullable|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'variants' => 'nullable|array',
            'variants.*.color' => 'nullable|string|max:255',
            'variants.*.size' => 'nullable|string|max:255',
            'variants.*.stock' => 'nullable|integer|min:0',
            'variants.*.sku' => 'nullable|string|max:255',
        ]);

        $product = Product::findOrFail($id);

        $product->update([
            'name' => $request->name,
            'barcode' => $request->barcode,
            'brand' => $request->brand,
            'category' => $request->category,
            'cost_price' => $request->cost_price ?? 0,
            'selling_price' => $request->selling_price,
        ]);

        // Simple method: delete old variants and recreate new variants
        $product->variants()->delete();

        if ($request->has('variants')) {
            foreach ($request->variants as $variant) {
                if (
                    !empty($variant['color']) ||
                    !empty($variant['size']) ||
                    !empty($variant['stock']) ||
                    !empty($variant['sku'])
                ) {
                    $product->variants()->create([
                        'color' => $variant['color'] ?? null,
                        'size' => $variant['size'] ?? null,
                        'stock' => $variant['stock'] ?? 0,
                        'sku' => $variant['sku'] ?? null,
                    ]);
                }
            }
        }

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product->load('variants')
        ]);
    }

    // DELETE PRODUCT
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully'
        ]);
    }
}