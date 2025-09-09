package com.tir.backend.controller.exception;

public record ErrorResponse(
        String message,
        String errorCode
) {
    public static ErrorResponse of(String message, String code) {
        return new ErrorResponse(message, code);
    }
}
