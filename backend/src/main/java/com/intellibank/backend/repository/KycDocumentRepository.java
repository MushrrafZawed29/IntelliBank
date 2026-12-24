
package com.intellibank.backend.repository;

import com.intellibank.backend.entity.KycDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface KycDocumentRepository
        extends JpaRepository<KycDocument, Long> {

    List<KycDocument> findByCustomerIdOrderBySubmissionDateDesc(
            Long customerId);

    List<KycDocument> findByStatusOrderBySubmissionDateDesc(
            String status);
}
