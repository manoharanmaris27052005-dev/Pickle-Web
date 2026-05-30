// ============================================================
// FILE: src/main/java/com/pickleshop/service/ReviewService.java
// ============================================================
package com.pickleshop.service;

import com.pickleshop.entity.*;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    // ── GET ALL REVIEWS FOR A PRODUCT ────────────────────────
    public List<Map<String, Object>> getProductReviews(Long productId) {
        List<Review> reviews = reviewRepository.findByProductId(productId);
        return reviews.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id",         r.getId());
            m.put("rating",     r.getRating());
            m.put("comment",    r.getComment());
            m.put("userName",   r.getUser().getName());
            m.put("createdAt",  r.getCreatedAt());
            return m;
        }).toList();
    }

    // ── ADD REVIEW ────────────────────────────────────────────
    @Transactional
    public Map<String, Object> addReview(String email, Long productId,
                                          int rating, String comment) {
        // Validate rating
        if (rating < 1 || rating > 5) throw new IllegalArgumentException("Rating must be 1–5");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // Check if user already reviewed this product
        if (reviewRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            throw new IllegalArgumentException("You have already reviewed this product");
        }

        // Check if user has purchased this product
        boolean hasPurchased = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId(),
                org.springframework.data.domain.PageRequest.of(0, 100))
                .getContent().stream()
                .filter(o -> o.getStatus() == Order.OrderStatus.DELIVERED)
                .flatMap(o -> o.getOrderItems().stream())
                .anyMatch(oi -> oi.getProduct().getId().equals(productId));

        if (!hasPurchased) {
            throw new IllegalArgumentException("You can only review products you have purchased and received");
        }

        Review review = Review.builder()
                .user(user).product(product)
                .rating(rating).comment(comment)
                .build();
        reviewRepository.save(review);

        // Update product average rating
        updateProductRating(product);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message",   "Review added successfully!");
        res.put("rating",    rating);
        res.put("comment",   comment);
        res.put("userName",  user.getName());
        return res;
    }

    // ── DELETE REVIEW (Admin or own) ──────────────────────────
    @Transactional
    public void deleteReview(Long reviewId, String email) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isOwner = review.getUser().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == User.Role.ADMIN;

        if (!isOwner && !isAdmin) {
            throw new SecurityException("Not authorized to delete this review");
        }

        Product product = review.getProduct();
        reviewRepository.delete(review);
        updateProductRating(product);
    }

    // ── RECALCULATE PRODUCT RATING ────────────────────────────
    private void updateProductRating(Product product) {
        List<Review> all = reviewRepository.findByProductId(product.getId());
        if (all.isEmpty()) {
            product.setRating(0.0);
            product.setReviewCount(0);
        } else {
            double avg = all.stream().mapToInt(Review::getRating).average().orElse(0.0);
            product.setRating(Math.round(avg * 10.0) / 10.0);
            product.setReviewCount(all.size());
        }
        productRepository.save(product);
    }
}
