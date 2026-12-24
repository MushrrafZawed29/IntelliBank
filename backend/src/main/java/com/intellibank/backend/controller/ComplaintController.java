
package com.intellibank.backend.controller;

import com.intellibank.backend.dto.ComplaintDecisionRequest;
import com.intellibank.backend.dto.ComplaintRequest;
import com.intellibank.backend.dto.ComplaintResponse;
import com.intellibank.backend.service.ComplaintService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    // CUSTOMER: Submit complaint
    @PostMapping("/complaints/submit")
    public ResponseEntity<ComplaintResponse> submitComplaint(
            Principal principal,
            @Valid @RequestBody ComplaintRequest request) {

        ComplaintResponse response = complaintService.submitComplaint(
                principal.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // CUSTOMER: View own complaints
    @GetMapping("/complaints/my-complaints")
    public ResponseEntity<List<ComplaintResponse>> getMyComplaints(
            Principal principal) {

        return ResponseEntity.ok(
                complaintService.getMyComplaints(principal.getName()));
    }

    // ADMIN: View all complaints
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/complaints")
    public ResponseEntity<List<ComplaintResponse>> getAllComplaints() {

        return ResponseEntity.ok(
                complaintService.getAllComplaints());
    }

    // ADMIN: View open complaints
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/complaints/open")
    public ResponseEntity<List<ComplaintResponse>> getOpenComplaints() {

        return ResponseEntity.ok(
                complaintService.getOpenComplaints());
    }

    // ADMIN: Update complaint status
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/complaints/{complaintId}/update")
    public ResponseEntity<ComplaintResponse> updateComplaint(
            @PathVariable Long complaintId,
            @Valid @RequestBody ComplaintDecisionRequest request) {

        return ResponseEntity.ok(
                complaintService.updateComplaint(complaintId, request));
    }
}
