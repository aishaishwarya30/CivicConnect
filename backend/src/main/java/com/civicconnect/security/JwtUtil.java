package com.civicconnect.security;

import com.civicconnect.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

  private final SecretKey key;
  private final long expirationMs;

  public JwtUtil(
      @Value("${jwt.secret}") String secret,
      @Value("${jwt.expiration-ms}") long expirationMs) {
    if (secret.length() < 32) {
      throw new IllegalArgumentException("jwt.secret must be at least 32 characters");
    }
    this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationMs = expirationMs;
  }

  public long getExpirationMs() {
    return expirationMs;
  }

  public String generateToken(User user) {
    Instant now = Instant.now();
    Instant exp = now.plusMillis(expirationMs);
    return Jwts.builder()
        .subject(user.getEmail())
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .claim("uid", user.getId())
        .claim("role", user.getRole().name())
        .signWith(key)
        .compact();
  }

  public Claims parseClaims(String token) {
    return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
  }

  public String extractEmail(String token) {
    return parseClaims(token).getSubject();
  }
}
