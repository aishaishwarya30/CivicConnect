package com.civicconnect.repository;

import com.civicconnect.model.Complaint;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

  List<Complaint> findByUser_IdOrderByCreatedAtDesc(Long userId);
}

