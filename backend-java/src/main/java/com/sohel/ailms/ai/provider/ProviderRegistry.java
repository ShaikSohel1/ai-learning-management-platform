package com.sohel.ailms.ai.provider;

import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ProviderRegistry {

    private final Map<String, AiProvider> providers = new ConcurrentHashMap<>();

    public ProviderRegistry(List<AiProvider> providerList) {
        for (AiProvider p : providerList) {
            providers.put(p.getProviderName().toLowerCase(), p);
        }
    }

    public AiProvider getProvider(String name) {
        if (name == null) return null;
        return providers.get(name.trim().toLowerCase());
    }

    public Collection<AiProvider> getAllProviders() {
        return providers.values();
    }
}
