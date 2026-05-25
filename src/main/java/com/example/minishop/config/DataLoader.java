package com.example.minishop.config;

import java.math.BigDecimal;
import java.util.List;

import com.example.minishop.model.Product;
import com.example.minishop.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {

    @Bean
    public CommandLineRunner loadProducts(ProductRepository productRepository) {
        return args -> {
            if (productRepository.count() > 0) {
                return;
            }

            List<Product> products = List.of(
                    new Product("Ноутбук", "Учебный ноутбук для работы и интернета", new BigDecimal("4200.00"), "Компьютеры", 5, true),
                    new Product("Мышь", "Оптическая беспроводная мышь", new BigDecimal("80.00"), "Аксессуары", 20, true),
                    new Product("Клавиатура", "Мембранная клавиатура с цифровым блоком", new BigDecimal("150.00"), "Аксессуары", 12, true),
                    new Product("Монитор", "Монитор 24 дюйма Full HD", new BigDecimal("650.00"), "Мониторы", 7, true),
                    new Product("Наушники", "Проводные наушники для учебы и музыки", new BigDecimal("210.00"), "Аудио", 10, true)
            );

            productRepository.saveAll(products);
        };
    }
}
