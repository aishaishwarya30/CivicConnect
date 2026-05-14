package com.civicconnect.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record ComplaintResponse(
    Long id,
    String title,
    String description,
    String category,
    String status,
    String priority,
    BigDecimal latitude,
    BigDecimal longitude,
    Long userId,
    String reporterEmail,
    Instant createdAt,
    Instant updatedAt) {}
