
package com.intellibank.backend.controller;

import com.intellibank.backend.dto.LoanApplicationRequest;
import com.intellibank.backend.dto.LoanDecisionRequest;
import com.intellibank.backend.dto.LoanResponse;
import com.intellibank.backend.service.LoanService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    // CUSTOMER: Apply for a loan
    @PostMapping("/loans/apply")
    public ResponseEntity<LoanResponse> applyLoan(
            @Valid @RequestBody LoanApplicationRequest request,
            Principal principal) {

        LoanResponse response = loanService.applyLoan(
                principal.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // CUSTOMER: View own loans
    @GetMapping("/loans/my-loans")
    public ResponseEntity<List<LoanResponse>> getMyLoans(
            Principal principal) {

        return ResponseEntity.ok(
                loanService.getMyLoans(principal.getName()));
    }

    // CUSTOMER: View individual loan
    @GetMapping("/loans/{loanId}")
    public ResponseEntity<LoanResponse> getLoanById(
            @PathVariable Long loanId,
            Principal principal) {

        return ResponseEntity.ok(
                loanService.getLoanById(
                        principal.getName(), loanId));
    }

    // ADMIN: View all loans
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/loans")
    public ResponseEntity<List<LoanResponse>> getAllLoans() {

        return ResponseEntity.ok(loanService.getAllLoans());
    }

    // ADMIN: View pending loans
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/loans/pending")
    public ResponseEntity<List<LoanResponse>> getPendingLoans() {

        return ResponseEntity.ok(loanService.getPendingLoans());
    }

    // ADMIN: Approve or reject loan
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/loans/{loanId}/decision")
    public ResponseEntity<LoanResponse> decideLoan(
            @PathVariable Long loanId,
            @Valid @RequestBody LoanDecisionRequest request) {

        return ResponseEntity.ok(
                loanService.decideLoan(loanId, request));
    }
}
