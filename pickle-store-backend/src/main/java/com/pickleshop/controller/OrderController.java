package com.pickleshop.controller;

import com.pickleshop.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

   @PostMapping
public ResponseEntity<?> placeOrder(
        @AuthenticationPrincipal UserDetails user,
        @RequestBody Map<String, String> body) {

    try {
        Map<String, Object> response = orderService.placeOrder(
                user.getUsername(),
                body.get("deliveryAddress"),
                body.get("paymentMethod"),
                body.get("couponCode"));

        return ResponseEntity.status(HttpStatus.CREATED).body(response);

    } catch (Exception e) {
        e.printStackTrace();
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
    @GetMapping
    public ResponseEntity<?> getMyOrders(@AuthenticationPrincipal UserDetails user,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(orderService.getUserOrders(user.getUsername(), page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }
}
