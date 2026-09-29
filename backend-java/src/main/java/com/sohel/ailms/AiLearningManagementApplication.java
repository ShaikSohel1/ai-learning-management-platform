package com.sohel.ailms;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.Environment;

@SpringBootApplication
public class AiLearningManagementApplication implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AiLearningManagementApplication.class);

    private final Environment env;

    public AiLearningManagementApplication(Environment env) {
        this.env = env;
    }

    public static void main(String[] args) {
        SpringApplication.run(AiLearningManagementApplication.class, args);
    }

    @Override
    public void run(String... args) {
        String port = env.getProperty("server.port", "8000");
        String primaryProvider = env.getProperty("ai.primary-provider", "groq");
        String fallbackProviders = env.getProperty("ai.fallback-providers", "gemini,openrouter");

        System.out.println("==================================================");
        System.out.println(" 🚀 MULTI-PROVIDER AI PLATFORM (SPRING BOOT 3)    ");
        System.out.println("==================================================");
        System.out.println(" • SERVER PORT       : " + port);
        System.out.println(" • PRIMARY PROVIDER  : " + primaryProvider.toUpperCase());
        System.out.println(" • FALLBACK PROVIDERS: " + fallbackProviders.toUpperCase());
        System.out.println(" • SWAGGER UI        : http://localhost:" + port + "/swagger-ui.html");
        System.out.println(" • ACTUATOR HEALTH   : http://localhost:" + port + "/actuator/health");
        System.out.println("==================================================");
    }
}
