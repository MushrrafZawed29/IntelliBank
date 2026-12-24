
package com.intellibank.backend.dto;

import java.time.LocalDateTime;

public class KycResponse {

    private Long id;
    private String documentType;
    private String status;
    private LocalDateTime submissionDate;
    private LocalDateTime verificationDate;
    private String remarks;

    public KycResponse(
            Long id,
            String documentType,
            String status,
            LocalDateTime submissionDate,
            LocalDateTime verificationDate,
            String remarks) {

        this.id = id;
        this.documentType = documentType;
        this.status = status;
        this.submissionDate = submissionDate;
        this.verificationDate = verificationDate;
        this.remarks = remarks;
    }

    public Long getId() {
        return id;
    }

    public String getDocumentType() {
        return documentType;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public LocalDateTime getVerificationDate() {
        return verificationDate;
    }

    public String getRemarks() {
        return remarks;
    }
}
