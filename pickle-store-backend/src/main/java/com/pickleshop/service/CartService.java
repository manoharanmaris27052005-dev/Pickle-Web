package com.pickleshop.service;

import com.pickleshop.entity.*;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    // ===== GET CART =====
    public Map<String, Object> getCart(String email) {
        User user = getUserByEmail(email);
        List<Cart> cartItems = cartRepository.findByUserId(user.getId());

        List<Map<String, Object>> items = cartItems.stream().map(cart -> {
            Map<String, Object> item = new HashMap<>();
            Product p = cart.getProduct();
            item.put("cartId", cart.getId());
            item.put("productId", p.getId());
            item.put("productName", p.getName());
            item.put("imageUrl", p.getImageUrl());
            item.put("unitPrice", p.getPrice());
            item.put("quantity", cart.getQuantity());
            item.put("totalPrice", p.getPrice().multiply(BigDecimal.valueOf(cart.getQuantity())));
            item.put("weight", p.getWeight());
            item.put("category", p.getCategory());
            return item;
        }).toList();

        BigDecimal subtotal = items.stream()
                .map(i -> (BigDecimal) i.get("totalPrice"))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> response = new HashMap<>();
        response.put("items", items);
        response.put("itemCount", items.size());
        response.put("subtotal", subtotal);
        response.put("deliveryCharge", subtotal.compareTo(new BigDecimal("499")) >= 0
                ? BigDecimal.ZERO : new BigDecimal("49"));
        return response;
    }

    // ===== ADD TO CART =====
    @Transactional
    public Map<String, Object> addToCart(String email, Long productId, int quantity) {
        User user = getUserByEmail(email);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getStockQuantity() < quantity) {
            throw new IllegalStateException("Only " + product.getStockQuantity() + " items in stock");
        }

        Optional<Cart> existing = cartRepository.findByUserIdAndProductId(user.getId(), productId);
        if (existing.isPresent()) {
            Cart cart = existing.get();
            cart.setQuantity(cart.getQuantity() + quantity);
            cartRepository.save(cart);
        } else {
            Cart cart = Cart.builder()
                    .user(user).product(product).quantity(quantity).build();
            cartRepository.save(cart);
        }

        log.info("Added to cart: product {} for user {}", productId, email);
        return getCart(email);
    }

    // ===== UPDATE QUANTITY =====
    @Transactional
    public Map<String, Object> updateQuantity(String email, Long cartId, int quantity) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (quantity <= 0) {
            cartRepository.delete(cart);
        } else {
            cart.setQuantity(quantity);
            cartRepository.save(cart);
        }
        return getCart(email);
    }

    // ===== REMOVE FROM CART =====
    @Transactional
    public Map<String, Object> removeFromCart(String email, Long cartId) {
        cartRepository.deleteById(cartId);
        return getCart(email);
    }

    // ===== CLEAR CART =====
    @Transactional
    public void clearCart(String email) {
        User user = getUserByEmail(email);
        cartRepository.deleteByUserId(user.getId());
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
