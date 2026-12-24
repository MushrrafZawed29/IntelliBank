
package com.intellibank.backend.service;

import com.intellibank.backend.dto.ComplaintDecisionRequest;
import com.intellibank.backend.dto.ComplaintRequest;
import com.intellibank.backend.dto.ComplaintResponse;
import com.intellibank.backend.entity.Complaint;
import com.intellibank.backend.entity.Customer;
import com.intellibank.backend.repository.ComplaintRepository;
import com.intellibank.backend.repository.CustomerRepository;
import com.intellibank.backend.workflow.event.ComplaintSubmittedEvent;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final CustomerRepository customerRepository;
    private final ApplicationEventPublisher eventPublisher;

    private static final Set<String> CATEGORIES = Set.of(
            "ACCOUNT", "TRANSACTION", "CARD", "LOAN", "KYC", "OTHER"
    );

    private static final Set<String> STATUSES = Set.of(
            "OPEN", "IN_PROGRESS", "RESOLVED", "REJECTED"
    );

    private static final Set<String> PRIORITIES = Set.of(
            "LOW", "MEDIUM", "HIGH"
    );

    public ComplaintService(
            ComplaintRepository complaintRepository,
            CustomerRepository customerRepository,
            ApplicationEventPublisher eventPublisher) {

        this.complaintRepository = complaintRepository;
        this.customerRepository = customerRepository;
        this.eventPublisher = eventPublisher;
    }

    public ComplaintResponse submitComplaint(
            String email, ComplaintRequest request) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        String category = request.getCategory()
                .trim().toUpperCase(Locale.ROOT);

        if (!CATEGORIES.contains(category)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid complaint category");
        }

        Complaint complaint = new Complaint();
        complaint.setSubject(request.getSubject().trim());
        complaint.setDescription(request.getDescription().trim());
        complaint.setCategory(category);
        complaint.setStatus("OPEN");
        complaint.setPriority("MEDIUM");
        complaint.setCustomer(customer);
        complaint.setRemarks("Complaint submitted successfully");

        Complaint savedComplaint = complaintRepository.save(complaint);

        eventPublisher.publishEvent(
                new ComplaintSubmittedEvent(
                        savedComplaint.getId(),
                        customer.getId(),
                        savedComplaint.getSubject(),
                        savedComplaint.getCategory(),
                        savedComplaint.getSubmittedAt()
                )
        );

        return convertToResponse(savedComplaint);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getMyComplaints(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return complaintRepository
                .findByCustomerIdOrderBySubmittedAtDesc(customer.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAllComplaints() {

        return complaintRepository.findAllByOrderBySubmittedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getOpenComplaints() {

        return complaintRepository.findByStatusOrderBySubmittedAtDesc("OPEN")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public ComplaintResponse updateComplaint(
            Long complaintId, ComplaintDecisionRequest request) {

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Complaint not found"));

        String status = request.getStatus()
                .trim().toUpperCase(Locale.ROOT);

        if (!STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid complaint status");
        }

        if (complaint.getResolvedAt() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This complaint has already been closed");
        }

        complaint.setStatus(status);

        if (request.getPriority() != null
                && !request.getPriority().isBlank()) {

            String priority = request.getPriority()
                    .trim().toUpperCase(Locale.ROOT);

            if (!PRIORITIES.contains(priority)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid complaint priority");
            }

            complaint.setPriority(priority);
        }

        if (request.getRemarks() != null) {
            complaint.setRemarks(request.getRemarks().trim());
        }

        if ("RESOLVED".equals(status) || "REJECTED".equals(status)) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        return convertToResponse(complaintRepository.save(complaint));
    }

    private ComplaintResponse convertToResponse(Complaint complaint) {

        return new ComplaintResponse(
                complaint.getId(),
                complaint.getSubject(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getStatus(),
                complaint.getPriority(),
                complaint.getSubmittedAt(),
                complaint.getResolvedAt(),
                complaint.getRemarks(),
                complaint.getCustomer().getId(),
                complaint.getCustomer().getFullName()
        );
    }
}
