
package com.intellibank.backend.service;

import com.intellibank.backend.dto.KycApplicationRequest;
import com.intellibank.backend.dto.KycDecisionRequest;
import com.intellibank.backend.dto.KycResponse;
import com.intellibank.backend.entity.Customer;
import com.intellibank.backend.entity.KycDocument;
import com.intellibank.backend.repository.CustomerRepository;
import com.intellibank.backend.repository.KycDocumentRepository;
import com.intellibank.backend.workflow.event.KycApplicationSubmittedEvent;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class KycService {

    private final KycDocumentRepository kycRepository;
    private final CustomerRepository customerRepository;
    private final ApplicationEventPublisher eventPublisher;

    public KycService(
            KycDocumentRepository kycRepository,
            CustomerRepository customerRepository,
            ApplicationEventPublisher eventPublisher) {

        this.kycRepository = kycRepository;
        this.customerRepository = customerRepository;
        this.eventPublisher = eventPublisher;
    }

    // CUSTOMER: Submit KYC application
    @Transactional
    public KycResponse submitKyc(
            String email,
            KycApplicationRequest request) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        KycDocument document = new KycDocument();

        document.setDocumentType(
                request.getDocumentType().toUpperCase());

        document.setDocumentNumber(
                request.getDocumentNumber());

        // Demo placeholder only. No real file is uploaded.
        document.setDocumentPath("DEMO_DOCUMENT_NOT_UPLOADED");

        document.setStatus("PENDING");
        document.setSubmissionDate(LocalDateTime.now());
        document.setRemarks("KYC submitted successfully");
        document.setCustomer(customer);

        KycDocument savedDocument = kycRepository.save(document);

        eventPublisher.publishEvent(
                new KycApplicationSubmittedEvent(
                        savedDocument.getId(),
                        customer.getId(),
                        savedDocument.getDocumentType(),
                        savedDocument.getSubmissionDate()
                )
        );

        return convertToResponse(savedDocument);
    }

    // CUSTOMER: View own KYC applications
    public List<KycResponse> getMyKyc(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return kycRepository
                .findByCustomerIdOrderBySubmissionDateDesc(
                        customer.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: View all KYC applications
    public List<KycResponse> getAllKyc() {

        return kycRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: View pending KYC applications
    public List<KycResponse> getPendingKyc() {

        return kycRepository
                .findByStatusOrderBySubmissionDateDesc("PENDING")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: Approve or reject KYC
    public KycResponse decideKyc(
            Long kycId,
            KycDecisionRequest request) {

        KycDocument document = kycRepository.findById(kycId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "KYC application not found"));

        if (!"PENDING".equals(document.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "KYC application has already been reviewed");
        }

        document.setStatus(request.getStatus().toUpperCase());
        document.setVerificationDate(LocalDateTime.now());
        document.setRemarks(request.getRemarks());

        return convertToResponse(kycRepository.save(document));
    }

    // Convert Entity to safe Response DTO
    private KycResponse convertToResponse(KycDocument document) {

        return new KycResponse(
                document.getId(),
                document.getDocumentType(),
                document.getStatus(),
                document.getSubmissionDate(),
                document.getVerificationDate(),
                document.getRemarks()
        );
    }
}
