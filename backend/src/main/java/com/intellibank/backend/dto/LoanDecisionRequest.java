
package com.intellibank.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class LoanDecisionRequest {

    @NotBlank(message = "Decision status is required")
    @Pattern(
        regexp = "APPROVED|REJECTED",
        message = "Decision must be APPROVED or REJECTED"
    )
    private String status;

    @Size(max = 500, message = "Remarks cannot exceed 500 characters")
    private String remarks;

    public LoanDecisionRequest() {
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
