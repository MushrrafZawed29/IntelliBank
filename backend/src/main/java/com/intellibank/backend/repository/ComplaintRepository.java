
package com.intellibank.backend.repository;

import com.intellibank.backend.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByCustomerIdOrderBySubmittedAtDesc(Long customerId);

    List<Complaint> findAllByOrderBySubmittedAtDesc();

    List<Complaint> findByStatusOrderBySubmittedAtDesc(String status);
}
