
package com.intellibank.backend.dto;

import java.time.LocalDateTime;

public class ComplaintResponse {

    private Long id;
    private String subject;
    private String description;
    private String category;
    private String status;
    private String priority;
    private LocalDateTime submittedAt;
    private LocalDateTime resolvedAt;
    private String remarks;

    private Long customerId;
    private String customerName;

    public ComplaintResponse(
            Long id,
            String subject,
            String description,
            String category,
            String status,
            String priority,
            LocalDateTime submittedAt,
            LocalDateTime resolvedAt,
            String remarks,
            Long customerId,
            String customerName) {

        this.id = id;
        this.subject = subject;
        this.description = description;
        this.category = category;
        this.status = status;
        this.priority = priority;
        this.submittedAt = submittedAt;
        this.resolvedAt = resolvedAt;
        this.remarks = remarks;
        this.customerId = customerId;
        this.customerName = customerName;
    }

    public Long getId() {
        return id;
    }

    public String getSubject() {
        return subject;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public String getRemarks() {
        return remarks;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }
}
