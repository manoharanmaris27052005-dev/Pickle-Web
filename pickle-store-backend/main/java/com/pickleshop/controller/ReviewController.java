// ============================================================
// FILE: src/main/java/com/pickleshop/controller/ReviewController.java
// ============================================================
package com.pickleshop.controller;

import com.pickleshop.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // GET /reviews/{productId} — Public
    @GetMapping("/{productId}")
    public ResponseEntity<?> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviews(productId));
    }

    // POST /reviews/{productId} — Auth required
    @PostMapping("/{productId}")
    public ResponseEntity<?> addReview(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long productId,
            @RequestBody Map<String, Object> body) {
        try {
            int rating     = Integer.parseInt(body.get("rating").toString());
            String comment = body.getOrDefault("comment", "").toString();
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(reviewService.addReview(user.getUsername(), productId, rating, comment));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // DELETE /reviews/{reviewId} — Auth required
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<?> deleteReview(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long reviewId) {
        try {
            reviewService.deleteReview(reviewId, user.getUsername());
            return ResponseEntity.ok(Map.of("message", "Review deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
