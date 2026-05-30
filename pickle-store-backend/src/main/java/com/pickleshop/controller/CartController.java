package com.pickleshop.controller;

import com.pickleshop.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<?> getCart(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(cartService.getCart(user.getUsername()));
    }

    @PostMapping
    public ResponseEntity<?> addToCart(@AuthenticationPrincipal UserDetails user,
                                        @RequestBody Map<String, Object> body) {
        Long productId = Long.valueOf(body.get("productId").toString());
        int quantity   = Integer.parseInt(body.getOrDefault("quantity", 1).toString());
        return ResponseEntity.ok(cartService.addToCart(user.getUsername(), productId, quantity));
    }

    @PutMapping("/{cartId}")
    public ResponseEntity<?> updateQty(@AuthenticationPrincipal UserDetails user,
                                        @PathVariable Long cartId,
                                        @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(
                cartService.updateQuantity(user.getUsername(), cartId, body.get("quantity")));
    }

    @DeleteMapping("/{cartId}")
    public ResponseEntity<?> removeItem(@AuthenticationPrincipal UserDetails user,
                                         @PathVariable Long cartId) {
        return ResponseEntity.ok(cartService.removeFromCart(user.getUsername(), cartId));
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart(@AuthenticationPrincipal UserDetails user) {
        cartService.clearCart(user.getUsername());
        return ResponseEntity.ok(Map.of("message", "Cart cleared"));
    }
}
