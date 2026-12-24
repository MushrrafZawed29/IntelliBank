
package com.intellibank.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class KycApplicationRequest {

    @NotBlank(message = "Document type is required")
    @Pattern(
        regexp = "AADHAAR|PAN|PASSPORT|VOTER_ID",
        message = "Invalid document type"
    )
    private String documentType;

    @NotBlank(message = "Document number is required")
    @Size(min = 4, max = 30,
          message = "Document number must be between 4 and 30 characters")
    private String documentNumber;

    public KycApplicationRequest() {
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }
}
