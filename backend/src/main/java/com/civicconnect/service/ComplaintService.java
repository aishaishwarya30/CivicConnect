package com.civicconnect.service;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.dto.ComplaintResponse;
import com.civicconnect.dto.StatusUpdateRequest;
import com.civicconnect.model.Complaint;
import com.civicconnect.model.Role;
import com.civicconnect.model.User;
import com.civicconnect.repository.ComplaintRepository;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ComplaintService {

  private static final Set<String> ALLOWED_STATUSES =
      Set.of("OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED");

  private final ComplaintRepository complaintRepository;

  public ComplaintService(ComplaintRepository complaintRepository) {
    this.complaintRepository = complaintRepository;
  }

  @Transactional
  public ComplaintResponse create(ComplaintRequest request, User currentUser) {
    Complaint c = new Complaint();
    c.setTitle(request.title().trim());
    c.setDescription(request.description().trim());
    c.setCategory(trimOrNull(request.category()));
    c.setPriority(trimOrNull(request.priority()));
    c.setLatitude(request.latitude());
    c.setLongitude(request.longitude());
    c.setStatus("OPEN");
    c.setUser(currentUser);
    complaintRepository.save(c);
    return toResponse(c);
  }

  @Transactional(readOnly = true)
  public List<ComplaintResponse> findAllFor(User currentUser) {
    if (currentUser.getRole() == Role.ADMIN) {
      return complaintRepository.findAll().stream().map(this::toResponse).toList();
    }
    return complaintRepository.findByUser_IdOrderByCreatedAtDesc(currentUser.getId()).stream()
        .map(this::toResponse)
        .toList();
  }

  @Transactional(readOnly = true)
  public ComplaintResponse getById(Long id, User currentUser) {
    Complaint c =
        complaintRepository
            .findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
    assertCanAccess(c, currentUser);
    return toResponse(c);
  }

  @Transactional
  public ComplaintResponse updateStatus(Long id, StatusUpdateRequest request, User currentUser) {
    if (currentUser.getRole() != Role.ADMIN) {
      throw new AccessDeniedException("Only administrators can update complaint status");
    }
    Complaint c =
        complaintRepository
            .findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
    String normalized = normalizeStatus(request.status());
    c.setStatus(normalized);
    complaintRepository.save(c);
    return toResponse(c);
  }

  @Transactional
  public void delete(Long id, User currentUser) {
    Complaint c =
        complaintRepository
            .findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
    if (currentUser.getRole() != Role.ADMIN
        && (c.getUser() == null || !c.getUser().getId().equals(currentUser.getId()))) {
      throw new AccessDeniedException("You can only delete your own complaints");
    }
    complaintRepository.delete(c);
  }

  private void assertCanAccess(Complaint c, User currentUser) {
    if (currentUser.getRole() == Role.ADMIN) {
      return;
    }
    if (c.getUser() != null && c.getUser().getId().equals(currentUser.getId())) {
      return;
    }
    throw new AccessDeniedException("You cannot access this complaint");
  }

  private ComplaintResponse toResponse(Complaint c) {
    Long uid = c.getUser() != null ? c.getUser().getId() : null;
    String email = c.getUser() != null ? c.getUser().getEmail() : null;
    return new ComplaintResponse(
        c.getId(),
        c.getTitle(),
        c.getDescription(),
        c.getCategory(),
        c.getStatus(),
        c.getPriority(),
        c.getLatitude(),
        c.getLongitude(),
        uid,
        email,
        c.getCreatedAt(),
        c.getUpdatedAt());
  }

  private static String trimOrNull(String s) {
    if (s == null || s.isBlank()) {
      return null;
    }
    return s.trim();
  }

  private static String normalizeStatus(String raw) {
    if (raw == null || raw.isBlank()) {
      throw new IllegalArgumentException("Status is required");
    }
    String s =
        raw.trim()
            .toUpperCase(Locale.ROOT)
            .replace('-', '_')
            .replace(' ', '_');
    if (!ALLOWED_STATUSES.contains(s)) {
      throw new IllegalArgumentException(
          "Invalid status. Allowed: OPEN, IN_PROGRESS, RESOLVED, CLOSED");
    }
    return s;
  }
}
