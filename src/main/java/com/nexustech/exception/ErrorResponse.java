package com.nexustech.exception;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {
    private int statusCode;
    private String message;
    private long timestamp;
    private Map<String, String> errors;

    public ErrorResponse(int statusCode, String message, long timestamp) {
        this(statusCode, message, timestamp, null);
    }
}
