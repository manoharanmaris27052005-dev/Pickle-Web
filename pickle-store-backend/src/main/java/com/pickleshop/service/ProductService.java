package com.pickleshop.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.pickleshop.entity.Product;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final Cloudinary cloudinary;

    // ===== GET ALL PRODUCTS (paginated) =====
    public Page<Product> getAllProducts(int page, int size, String sortBy) {
        Sort sort = switch (sortBy) {
            case "price_asc"  -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "rating"     -> Sort.by("rating").descending();
            case "newest"     -> Sort.by("createdAt").descending();
            default            -> Sort.by("reviewCount").descending();
        };
        Pageable pageable = PageRequest.of(page, size, sort);
        return productRepository.findByActiveTrue(pageable);
    }

    // ===== GET BY CATEGORY =====
    public Page<Product> getByCategory(String category, int page, int size) {
        Product.Category cat = Product.Category.valueOf(category.toUpperCase());
        Pageable pageable = PageRequest.of(page, size, Sort.by("rating").descending());
        return productRepository.findByCategoryAndActiveTrue(cat, pageable);
    }

    // ===== SEARCH =====
    public Page<Product> searchProducts(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.searchProducts(keyword, pageable);
    }

    // ===== GET BY ID =====
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    // ===== GET BESTSELLERS =====
    public List<Product> getBestsellers() {
        return productRepository.findByBestsellerTrueAndActiveTrue();
    }

    // ===== GET TOP RATED =====
    public List<Product> getTopRated(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return productRepository.findTopRatedProducts(pageable);
    }

    // ===== CREATE PRODUCT (Admin) =====
    @Transactional
    public Product createProduct(Product product, MultipartFile image) throws IOException {
        if (image != null && !image.isEmpty()) {
            uploadImage(product, image);
        }
        Product saved = productRepository.save(product);
        log.info("Product created: {}", saved.getName());
        return saved;
    }

    // ===== UPDATE PRODUCT (Admin) =====
    @Transactional
    public Product updateProduct(Long id, Product updates, MultipartFile image) throws IOException {
        Product existing = getProductById(id);

        if (updates.getName() != null)          existing.setName(updates.getName());
        if (updates.getDescription() != null)   existing.setDescription(updates.getDescription());
        if (updates.getIngredients() != null)   existing.setIngredients(updates.getIngredients());
        if (updates.getPrice() != null)         existing.setPrice(updates.getPrice());
        if (updates.getMrpPrice() != null)      existing.setMrpPrice(updates.getMrpPrice());
        if (updates.getWeight() != null)        existing.setWeight(updates.getWeight());
        if (updates.getStockQuantity() != null) existing.setStockQuantity(updates.getStockQuantity());
        if (updates.getCategory() != null)      existing.setCategory(updates.getCategory());

        if (image != null && !image.isEmpty()) {
            // Delete old image from Cloudinary
            if (existing.getCloudinaryPublicId() != null) {
                cloudinary.uploader().destroy(existing.getCloudinaryPublicId(), ObjectUtils.emptyMap());
            }
            uploadImage(existing, image);
        }

        return productRepository.save(existing);
    }

    // ===== DELETE PRODUCT (Admin) =====
    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);

        // Delete image from Cloudinary
        if (product.getCloudinaryPublicId() != null) {
            try {
                cloudinary.uploader().destroy(product.getCloudinaryPublicId(), ObjectUtils.emptyMap());
            } catch (IOException e) {
                log.warn("Failed to delete Cloudinary image for product {}", id);
            }
        }

        // Soft delete
        product.setActive(false);
        productRepository.save(product);
        log.info("Product soft-deleted: {}", id);
    }

    // ===== UPDATE STOCK =====
    @Transactional
    public void updateStock(Long productId, int quantityToDeduct) {
        Product product = getProductById(productId);
        int newQty = product.getStockQuantity() - quantityToDeduct;
        if (newQty < 0) throw new IllegalStateException("Insufficient stock for: " + product.getName());
        product.setStockQuantity(newQty);
        productRepository.save(product);
    }

    // ===== CLOUDINARY IMAGE UPLOAD =====
    private void uploadImage(Product product, MultipartFile image) throws IOException {
        Map<String, Object> options = ObjectUtils.asMap(
                "folder", "pickle-store/products",
                "public_id", "product_" + System.currentTimeMillis(),
                "overwrite", true,
                "resource_type", "image"
        );
        Map<?, ?> result = cloudinary.uploader().upload(image.getBytes(), options);
        product.setImageUrl((String) result.get("secure_url"));
        product.setCloudinaryPublicId((String) result.get("public_id"));
    }
}
