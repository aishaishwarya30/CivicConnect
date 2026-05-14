package com.civicconnect.controller;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.dto.ComplaintResponse;
import com.civicconnect.dto.StatusUpdateRequest;
import com.civicconnect.model.User;
import com.civicconnect.service.ComplaintService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

  private final ComplaintService complaintService;

  public ComplaintController(ComplaintService complaintService) {
    this.complaintService = complaintService;
  }

  @PostMapping
  public ResponseEntity<ComplaintResponse> create(
      @Valid @RequestBody ComplaintRequest request, @AuthenticationPrincipal User user) {
    return ResponseEntity.ok(complaintService.create(request, user));
  }

  @GetMapping
  public List<ComplaintResponse> list(@AuthenticationPrincipal User user) {
    return complaintService.findAllFor(user);
  }

  @GetMapping("/{id}")
  public ComplaintResponse getById(
      @PathVariable Long id, @AuthenticationPrincipal User user) {
    return complaintService.getById(id, user);
  }

  @PatchMapping("/{id}/status")
  public ComplaintResponse updateStatus(
      @PathVariable Long id,
      @Valid @RequestBody StatusUpdateRequest request,
      @AuthenticationPrincipal User user) {
    return complaintService.updateStatus(id, request, user);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(
      @PathVariable Long id, @AuthenticationPrincipal User user) {
    complaintService.delete(id, user);
    return ResponseEntity.noContent().build();
  }
}
