package com.civicconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ComplaintRequest(
    @NotBlank @Size(max = 255) String title,
    @NotBlank String description,
    @Size(max = 100) String category,
    @Size(max = 50) String priority,
    BigDecimal latitude,
    BigDecimal longitude) {}
