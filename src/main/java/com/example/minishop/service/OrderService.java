package com.example.minishop.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.example.minishop.dto.OrderRequest;
import com.example.minishop.exception.BadRequestException;
import com.example.minishop.exception.InsufficientProductQuantityException;
import com.example.minishop.exception.ResourceNotFoundException;
import com.example.minishop.model.Order;
import com.example.minishop.model.OrderStatus;
import com.example.minishop.model.Product;
import com.example.minishop.repository.OrderRepository;
import com.example.minishop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Заказ с id " + id + " не найден"));
    }

    @Transactional
    public Order createOrder(OrderRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Товар с id " + request.getProductId() + " не найден"));

        if (!product.isAvailable() || product.getQuantity() == 0) {
            throw new BadRequestException("Товар недоступен для заказа");
        }

        if (product.getQuantity() < request.getQuantity()) {
            throw new InsufficientProductQuantityException(
                    "Недостаточно товара на складе. Доступно: " + product.getQuantity()
            );
        }

        product.setQuantity(product.getQuantity() - request.getQuantity());
        if (product.getQuantity() == 0) {
            product.setAvailable(false);
        }
        productRepository.save(product);

        Order order = new Order();
        order.setCustomerName(request.getCustomerName().trim());
        order.setCustomerPhone(request.getCustomerPhone().trim());
        order.setProductId(product.getId());
        order.setProductName(product.getName());
        order.setQuantity(request.getQuantity());
        order.setTotalPrice(calculateTotalPrice(product.getPrice(), request.getQuantity()));
        order.setStatus(OrderStatus.NEW);
        order.setCreatedAt(LocalDateTime.now());

        return orderRepository.save(order);
    }

    public Order updateOrderStatus(Long id, OrderStatus status) {
        Order order = getOrderById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    public void deleteOrder(Long id) {
        Order order = getOrderById(id);
        orderRepository.delete(order);
    }

    private BigDecimal calculateTotalPrice(BigDecimal price, Integer quantity) {
        return price.multiply(BigDecimal.valueOf(quantity));
    }
}
