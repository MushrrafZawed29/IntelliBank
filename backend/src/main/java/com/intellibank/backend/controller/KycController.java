
package com.intellibank.backend.controller;

import com.intellibank.backend.dto.KycApplicationRequest;
import com.intellibank.backend.dto.KycDecisionRequest;
import com.intellibank.backend.dto.KycResponse;
import com.intellibank.backend.service.KycService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class KycController {

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    @PostMapping("/kyc/submit")
    public ResponseEntity<KycResponse> submitKyc(
            @Valid @RequestBody KycApplicationRequest request,
            Principal principal) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(kycService.submitKyc(
                        principal.getName(), request));
    }

    @GetMapping("/kyc/my-kyc")
    public ResponseEntity<List<KycResponse>> getMyKyc(
            Principal principal) {

        return ResponseEntity.ok(
                kycService.getMyKyc(principal.getName()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/kyc")
    public ResponseEntity<List<KycResponse>> getAllKyc() {

        return ResponseEntity.ok(kycService.getAllKyc());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/kyc/pending")
    public ResponseEntity<List<KycResponse>> getPendingKyc() {

        return ResponseEntity.ok(kycService.getPendingKyc());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/kyc/{kycId}/decision")
    public ResponseEntity<KycResponse> decideKyc(
            @PathVariable Long kycId,
            @Valid @RequestBody KycDecisionRequest request) {

        return ResponseEntity.ok(
                kycService.decideKyc(kycId, request));
    }
}
