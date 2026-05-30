package com.pickleshop.controller;

import com.pickleshop.entity.Order;
import com.pickleshop.entity.User;
import com.pickleshop.repository.OrderRepository;
import com.pickleshop.repository.ProductRepository;
import com.pickleshop.repository.UserRepository;
import com.pickleshop.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final OrderService orderService;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @GetMapping("/analytics")
    public ResponseEntity<?> analytics() {
        LocalDateTime start = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0);
        LocalDateTime end   = LocalDateTime.now();

        BigDecimal revenue = orderRepository.getTotalRevenue(start, end);
        Long orders        = orderRepository.getOrderCount(start, end);

        return ResponseEntity.ok(Map.of(
            "totalRevenue",      revenue != null ? revenue : BigDecimal.ZERO,
            "totalOrdersMonth",  orders  != null ? orders  : 0L,
            "totalUsers",        userRepository.count(),
            "totalProducts",     productRepository.countByActiveTrue(),
            "pendingOrders",     orderRepository.findByStatus(Order.OrderStatus.PENDING).size(),
            "outOfStock",        productRepository.countByStockQuantityEquals(0)
        ));
    }

    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                           @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, body.get("status")));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(userRepository.findAll(PageRequest.of(page, size)));
    }

    @PatchMapping("/users/{id}/block")
    public ResponseEntity<?> toggleBlock(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new com.pickleshop.exception.ResourceNotFoundException("User not found"));
        user.setActive(!user.isActive());
        userRepository.save(user);
        return ResponseEntity.ok(Map.of(
            "message", user.isActive() ? "User unblocked" : "User blocked",
            "active",  user.isActive()
        ));
    }
}
