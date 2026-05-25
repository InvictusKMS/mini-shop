package com.example.minishop.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ProductRequest {

    @NotBlank(message = "Название товара обязательно")
    @Size(max = 255, message = "Название товара слишком длинное")
    private String name;

    @NotBlank(message = "Описание товара обязательно")
    @Size(max = 1500, message = "Описание товара слишком длинное")
    private String description;

    @NotNull(message = "Цена товара обязательна")
    @DecimalMin(value = "0.01", message = "Цена должна быть больше 0")
    private BigDecimal price;

    @NotBlank(message = "Категория товара обязательна")
    @Size(max = 255, message = "Категория товара слишком длинная")
    private String category;

    @NotNull(message = "Количество товара обязательно")
    @Min(value = 0, message = "Количество не может быть отрицательным")
    private Integer quantity;

    @NotNull(message = "Признак доступности обязателен")
    private Boolean available;

    public ProductRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }
}
