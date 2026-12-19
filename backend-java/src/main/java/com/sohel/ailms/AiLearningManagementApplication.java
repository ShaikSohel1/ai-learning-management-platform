package com.sohel.ailms;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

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
        boolean isProd = env.acceptsProfiles(Profiles.of("prod"));

        log.info("AI Learning Management Platform started | port={} | profile={} | primaryProvider={} | fallbacks={}",
                port,
                String.join(",", env.getActiveProfiles()),
                primaryProvider.toUpperCase(),
                fallbackProviders.toUpperCase());

        if (!isProd) {
            log.info("Local Swagger UI: http://localhost:{}/swagger-ui.html", port);
            log.info("Local Actuator Health: http://localhost:{}/actuator/health", port);
        }
    }
}
