package com.example.minishop.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI miniShopOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Mini Shop API")
                        .description("Учебное REST API для мини-магазина товаров")
                        .version("1.0.0")
                        .contact(new Contact().name("Student Lab")));
    }
}
