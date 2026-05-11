<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ProductVariant;
use App\Models\InventoryMovement;

class ProductVariantController extends Controller
{
    public function updateStock(Request $request, $id)
    {
        $request->validate([
            'action' => 'required|in:add,reduce,set,damaged',
            'quantity' => 'required|integer|min:0',
            'reason' => 'nullable|string|max:255',
            'note' => 'nullable|string|max:1000',
        ]);

        $variant = ProductVariant::with('product')->findOrFail($id);

        $oldStock = (int) $variant->stock;
        $quantity = (int) $request->quantity;
        $newStock = $oldStock;

        if ($request->action === 'add') {
            $newStock = $oldStock + $quantity;
        }

        if ($request->action === 'reduce' || $request->action === 'damaged') {
            $newStock = max(0, $oldStock - $quantity);
        }

        if ($request->action === 'set') {
            $newStock = $quantity;
        }

        $variant->stock = $newStock;
        $variant->save();

        InventoryMovement::create([
            'product_variant_id' => $variant->id,
            'action' => $request->action,
            'reason' => $request->reason,
            'quantity' => $quantity,
            'old_stock' => $oldStock,
            'new_stock' => $newStock,
            'note' => $request->note,
        ]);

        return response()->json([
            'message' => 'Stock updated successfully',
            'variant' => $variant->load('product'),
        ]);
    }

    public function movements()
    {
        return InventoryMovement::with('variant.product')
            ->latest()
            ->take(50)
            ->get();
    }
}