
package com.intellibank.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ComplaintDecisionRequest {

    @NotBlank(message = "Status is required")
    private String status;

    private String priority;

    @Size(max = 500, message = "Remarks cannot exceed 500 characters")
    private String remarks;

    public ComplaintDecisionRequest() {
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
