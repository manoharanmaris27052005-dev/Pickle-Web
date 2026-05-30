// ============================================================
// FILE: src/main/java/com/pickleshop/controller/OrderTrackingController.java
// ============================================================
package com.pickleshop.controller;

import com.pickleshop.service.OrderTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderTrackingController {

    private final OrderTrackingService trackingService;

    // GET /orders/{id}/tracking
    @GetMapping("/{id}/tracking")
    public ResponseEntity<?> getTracking(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long id) {
        try {
            return ResponseEntity.ok(trackingService.getOrderTracking(id, user.getUsername()));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error", "Not authorized"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
