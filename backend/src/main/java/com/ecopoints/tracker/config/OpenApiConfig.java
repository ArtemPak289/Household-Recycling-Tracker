package com.ecopoints.tracker.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI ecoPointsOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("EcoPoints Recycling Tracker API")
                        .version("1.0.0")
                        .description("REST API for tracking household recycling, EcoPoints gamification, CO2 impact analytics, CSV exports, and eco-reward redemptions.")
                        .contact(new Contact().name("EcoPoints Tracker")));
    }
}
