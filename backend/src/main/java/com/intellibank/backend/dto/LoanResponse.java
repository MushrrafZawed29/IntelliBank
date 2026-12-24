
package com.intellibank.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class LoanResponse {

    private Long id;
    private String loanType;
    private BigDecimal loanAmount;
    private BigDecimal interestRate;
    private Integer tenureMonths;
    private BigDecimal monthlyEmi;
    private String status;
    private LocalDateTime applicationDate;
    private LocalDateTime decisionDate;
    private String remarks;

    public LoanResponse() {
    }

    public LoanResponse(
            Long id,
            String loanType,
            BigDecimal loanAmount,
            BigDecimal interestRate,
            Integer tenureMonths,
            BigDecimal monthlyEmi,
            String status,
            LocalDateTime applicationDate,
            LocalDateTime decisionDate,
            String remarks) {

        this.id = id;
        this.loanType = loanType;
        this.loanAmount = loanAmount;
        this.interestRate = interestRate;
        this.tenureMonths = tenureMonths;
        this.monthlyEmi = monthlyEmi;
        this.status = status;
        this.applicationDate = applicationDate;
        this.decisionDate = decisionDate;
        this.remarks = remarks;
    }

    public Long getId() {
        return id;
    }

    public String getLoanType() {
        return loanType;
    }

    public BigDecimal getLoanAmount() {
        return loanAmount;
    }

    public BigDecimal getInterestRate() {
        return interestRate;
    }

    public Integer getTenureMonths() {
        return tenureMonths;
    }

    public BigDecimal getMonthlyEmi() {
        return monthlyEmi;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getApplicationDate() {
        return applicationDate;
    }

    public LocalDateTime getDecisionDate() {
        return decisionDate;
    }

    public String getRemarks() {
        return remarks;
    }
}
