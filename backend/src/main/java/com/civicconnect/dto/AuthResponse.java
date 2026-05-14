package com.civicconnect.dto;

import com.civicconnect.model.Role;

public record AuthResponse(
    String token,
    String tokenType,
    long expiresInMs,
    String email,
    String firstName,
    String lastName,
    Role role) {}
