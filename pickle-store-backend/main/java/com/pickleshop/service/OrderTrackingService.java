// ============================================================
// PATCH: Add email triggers to existing OrderService.java
// Find the placeOrder() method and add these two lines AFTER:
//   Order saved = orderRepository.save(order);
//
//   emailService.sendOrderConfirmationEmail(saved);  ← ADD THIS
//
// Find the updateOrderStatus() method and add this AFTER save:
//   if ("SHIPPED".equals(status))    emailService.sendShippingEmail(order);
//   if ("DELIVERED".equals(status))  emailService.sendDeliveredEmail(order);
//
// Also ADD this field to OrderService class:
//   private final EmailService emailService;
//
// Also CALL welcome email in AuthService.register() AFTER:
//   User saved = userRepository.save(user);
//   emailService.sendWelcomeEmail(saved);  ← ADD THIS
//   Also add: private final EmailService emailService;
// ============================================================

// ============================================================
// FILE: src/main/java/com/pickleshop/service/OrderTrackingService.java
// ============================================================
package com.pickleshop.service;

import com.pickleshop.entity.Order;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.OrderRepository;
import com.pickleshop.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderTrackingService {

    private final OrderRepository orderRepository;
    private final UserRepository  userRepository;

    // ── GET TRACKING TIMELINE FOR AN ORDER ───────────────────
    public Map<String, Object> getOrderTracking(Long orderId, String email) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        // Verify ownership
        if (!order.getUser().getEmail().equals(email)) {
            throw new SecurityException("Not authorized to view this order");
        }

        List<Map<String, Object>> timeline = buildTimeline(order);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("orderNumber",    order.getOrderNumber());
        result.put("currentStatus",  order.getStatus().name());
        result.put("paymentStatus",  order.getPaymentStatus().name());
        result.put("deliveryAddress",order.getDeliveryAddress());
        result.put("finalAmount",    order.getFinalAmount());
        result.put("timeline",       timeline);
        result.put("estimatedDelivery", getEstimatedDelivery(order));
        return result;
    }

    // ── BUILD STATUS TIMELINE ─────────────────────────────────
    private List<Map<String, Object>> buildTimeline(Order order) {
        List<Map<String, Object>> steps = new ArrayList<>();
        Order.OrderStatus current = order.getStatus();

        String[][] stages = {
            {"PENDING",           "🕐", "Order Placed",         "We received your order"},
            {"CONFIRMED",         "✅", "Order Confirmed",      "Payment verified & order accepted"},
            {"PROCESSING",        "📦", "Packing",              "Your pickles are being packed with love"},
            {"SHIPPED",           "🚚", "Shipped",              "On the way to your doorstep"},
            {"OUT_FOR_DELIVERY",  "🏍️","Out for Delivery",     "Almost there! Arriving today"},
            {"DELIVERED",         "🎉", "Delivered",            "Enjoy your pickles!"},
        };

        boolean passed = false;
        for (String[] stage : stages) {
            boolean isCurrent = stage[0].equals(current.name());
            boolean isDone    = !passed && !isCurrent;

            if (current.name().equals("CANCELLED")) {
                Map<String, Object> s = new LinkedHashMap<>();
                s.put("status",      "CANCELLED");
                s.put("icon",        "❌");
                s.put("label",       "Order Cancelled");
                s.put("description", "Your order was cancelled");
                s.put("state",       "cancelled");
                steps.clear();
                steps.add(s);
                break;
            }

            Map<String, Object> s = new LinkedHashMap<>();
            s.put("status",      stage[0]);
            s.put("icon",        stage[1]);
            s.put("label",       stage[2]);
            s.put("description", stage[3]);
            s.put("state",       isCurrent ? "current" : isDone ? "done" : "pending");
            steps.add(s);

            if (isCurrent) passed = true;
        }
        return steps;
    }

    private String getEstimatedDelivery(Order order) {
        return switch (order.getStatus()) {
            case PENDING, CONFIRMED  -> "3–5 business days";
            case PROCESSING          -> "2–4 business days";
            case SHIPPED             -> "1–3 business days";
            case OUT_FOR_DELIVERY    -> "Today";
            case DELIVERED           -> "Delivered";
            case CANCELLED, REFUNDED -> "N/A";
        };
    }
}
