package com.sohel.ailms.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
public class AllProvidersExhaustedException extends ProviderUnavailableException {

    public AllProvidersExhaustedException(String message) {
        super(message != null ? message : "All configured AI models and providers are currently unavailable. Please try again shortly.");
    }
}
