package com.pickleshop.service;

import com.pickleshop.entity.*;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.*;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    // ===== PLACE ORDER =====
    @Transactional
    public Map<String, Object> placeOrder(String email, String deliveryAddress,
                                           String paymentMethodStr, String couponCode) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // List<Cart> cartItems = cartRepository.findByUserId(user.getId());
        System.out.println("===== ORDER DEBUG =====");
System.out.println("Email = " + email);
System.out.println("User ID = " + user.getId());

List<Cart> cartItems = cartRepository.findByUserId(user.getId());

System.out.println("Cart Size = " + cartItems.size());
        if (cartItems.isEmpty()) throw new IllegalStateException("Cart is empty");

        // Calculate totals
        BigDecimal subtotal = cartItems.stream()
                .map(c -> c.getProduct().getPrice().multiply(BigDecimal.valueOf(c.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = applyCoupon(couponCode, subtotal);
        BigDecimal delivery = subtotal.compareTo(new BigDecimal("499")) >= 0
                ? BigDecimal.ZERO : new BigDecimal("49");
        BigDecimal finalAmount = subtotal.subtract(discount).add(delivery);

        // Build order
        Order order = Order.builder()
                .user(user)
                .totalAmount(subtotal)
                .discountAmount(discount)
                .deliveryCharge(delivery)
                .finalAmount(finalAmount)
                .deliveryAddress(deliveryAddress)
                .couponCode(couponCode)
                .paymentMethod(Order.PaymentMethod.valueOf(paymentMethodStr))
                .status(Order.OrderStatus.PENDING)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .build();

        // Build order items
        List<OrderItem> orderItems = cartItems.stream().map(cart -> {
            BigDecimal itemTotal = cart.getProduct().getPrice()
                    .multiply(BigDecimal.valueOf(cart.getQuantity()));
            return OrderItem.builder()
                    .order(order)
                    .product(cart.getProduct())
                    .quantity(cart.getQuantity())
                    .unitPrice(cart.getProduct().getPrice())
                    .totalPrice(itemTotal)
                    .build();
        }).toList();

        order.setOrderItems(new ArrayList<>(orderItems));
        Order saved = orderRepository.save(order);

        // Deduct stock
        cartItems.forEach(c ->
                productService.updateStock(c.getProduct().getId(), c.getQuantity()));

        // Clear cart
        cartRepository.deleteByUserId(user.getId());
        log.info("Order placed: {} for user {}", saved.getOrderNumber(), email);

        // Create Razorpay order if not COD
        if (!paymentMethodStr.equals("CASH_ON_DELIVERY")) {
            return createRazorpayOrder(saved);
        }

        saved.setStatus(Order.OrderStatus.CONFIRMED);
        saved.setPaymentStatus(Order.PaymentStatus.PENDING);
        orderRepository.save(saved);

        return buildOrderResponse(saved);
    }

    // ===== CREATE RAZORPAY ORDER =====
    private Map<String, Object> createRazorpayOrder(Order order) throws RazorpayException {
        RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        JSONObject options = new JSONObject();
        // Amount in paise (INR)
        options.put("amount", order.getFinalAmount().multiply(new BigDecimal("100")).intValue());
        options.put("currency", "INR");
        options.put("receipt", order.getOrderNumber());
        options.put("notes", new JSONObject().put("orderNumber", order.getOrderNumber()));

        com.razorpay.Order razorpayOrder = client.orders.create(options);
        String rzpOrderId = razorpayOrder.get("id");

        order.setRazorpayOrderId(rzpOrderId);
        orderRepository.save(order);

        Map<String, Object> response = buildOrderResponse(order);
        response.put("razorpayOrderId", rzpOrderId);
        response.put("amount", order.getFinalAmount());
        response.put("currency", "INR");
        response.put("keyId", razorpayKeyId);
        return response;
    }

    // ===== VERIFY RAZORPAY PAYMENT =====
    @Transactional
    public Map<String, Object> verifyPayment(String razorpayOrderId,
                                              String razorpayPaymentId,
                                              String razorpaySignature) throws Exception {
        // Verify signature (HMAC SHA256)
        String payload = razorpayOrderId + "|" + razorpayPaymentId;
        String generated = hmacSHA256(payload, razorpayKeySecret);

        if (!generated.equals(razorpaySignature)) {
            throw new SecurityException("Payment signature verification failed");
        }

        Order order = orderRepository.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        order.setRazorpayPaymentId(razorpayPaymentId);
        order.setPaymentStatus(Order.PaymentStatus.PAID);
        order.setStatus(Order.OrderStatus.CONFIRMED);
        orderRepository.save(order);

        log.info("Payment verified for order: {}", order.getOrderNumber());
        return buildOrderResponse(order);
    }

    // ===== GET USER ORDERS =====
    public Page<Order> getUserOrders(String email, int page, int size) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Pageable pageable = PageRequest.of(page, size);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
    }

    // ===== GET ORDER BY ID =====
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    // ===== UPDATE ORDER STATUS (Admin) =====
    @Transactional
    public Order updateOrderStatus(Long orderId, String status) {
        Order order = getOrderById(orderId);
        order.setStatus(Order.OrderStatus.valueOf(status.toUpperCase()));
        return orderRepository.save(order);
    }

    // ===== HELPERS =====
    private BigDecimal applyCoupon(String code, BigDecimal subtotal) {
        if (code == null) return BigDecimal.ZERO;
        return switch (code.toUpperCase()) {
            case "PICKLE20" -> subtotal.multiply(new BigDecimal("0.20"));
            case "PICKLE10" -> subtotal.multiply(new BigDecimal("0.10"));
            case "FIRST50"  -> new BigDecimal("50");
            default          -> BigDecimal.ZERO;
        };
    }

    private Map<String, Object> buildOrderResponse(Order order) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", order.getId());
        response.put("orderNumber", order.getOrderNumber());
        response.put("totalAmount", order.getTotalAmount());
        response.put("discountAmount", order.getDiscountAmount());
        response.put("finalAmount", order.getFinalAmount());
        response.put("status", order.getStatus().name());
        response.put("paymentStatus", order.getPaymentStatus().name());
        response.put("deliveryAddress", order.getDeliveryAddress());
        response.put("createdAt", order.getCreatedAt());
        response.put("itemCount", order.getOrderItems().size());
        return response;
    }

    private String hmacSHA256(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) sb.append(String.format("%02x", b));
        return sb.toString();
    }
}
