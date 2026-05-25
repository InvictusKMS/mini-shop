package com.example.minishop.service;

import java.util.List;
import java.util.Locale;

import com.example.minishop.dto.ProductRequest;
import com.example.minishop.exception.ResourceNotFoundException;
import com.example.minishop.model.Product;
import com.example.minishop.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts(String name, String category, String sort) {
        Sort sorting = buildSorting(sort);
        return productRepository.findAll(sorting).stream()
                .filter(product -> matchesName(product, name))
                .filter(product -> matchesCategory(product, category))
                .toList();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Товар с id " + id + " не найден"));
    }

    public Product createProduct(ProductRequest request) {
        Product product = new Product();
        copyFields(product, request);
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, ProductRequest request) {
        Product product = getProductById(id);
        copyFields(product, request);
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }

    private void copyFields(Product product, ProductRequest request) {
        product.setName(request.getName().trim());
        product.setDescription(request.getDescription().trim());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory().trim());
        product.setQuantity(request.getQuantity());
        product.setAvailable(Boolean.TRUE.equals(request.getAvailable()) && request.getQuantity() > 0);
    }

    private Sort buildSorting(String sort) {
        if ("desc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Direction.DESC, "price");
        }
        if ("asc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Direction.ASC, "price");
        }
        return Sort.unsorted();
    }

    private boolean matchesName(Product product, String name) {
        if (name == null || name.isBlank()) {
            return true;
        }
        return product.getName().toLowerCase(Locale.ROOT).contains(name.trim().toLowerCase(Locale.ROOT));
    }

    private boolean matchesCategory(Product product, String category) {
        if (category == null || category.isBlank()) {
            return true;
        }
        return product.getCategory().equalsIgnoreCase(category.trim());
    }
}
