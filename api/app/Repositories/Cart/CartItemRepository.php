<?php

namespace App\Repositories\Cart;

use App\Models\CartItem;

class CartItemRepository {

    public function exists(int $cartId, int $tradeItemId): bool {
        return CartItem::where([
            'cart_id' => $cartId,
            'trade_item_id' => $tradeItemId
        ])->exists();
    }

    public function findFirst (int $cartId) {
        return CartItem::where('cart_id', $cartId)->first();
    }

    public function create(array $data): CartItem {
        return CartItem::create($data);
    }

    public function remove(int $cartId, int $tradeItemId): void {
        CartItem::where([
            'cart_id' => $cartId,
            'trade_item_id' => $tradeItemId
        ])->delete();
    }

    public function clear(int $cartId): void {
        CartItem::where(
            'cart_id',
            $cartId
        )->delete();
    }
}