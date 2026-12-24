
package com.intellibank.backend.service;

import com.intellibank.backend.dto.LoanApplicationRequest;
import com.intellibank.backend.dto.LoanDecisionRequest;
import com.intellibank.backend.dto.LoanResponse;
import com.intellibank.backend.entity.Customer;
import com.intellibank.backend.entity.Loan;
import com.intellibank.backend.repository.CustomerRepository;
import com.intellibank.backend.repository.LoanRepository;
import com.intellibank.backend.workflow.event.LoanApplicationSubmittedEvent;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class LoanService {

    private final LoanRepository loanRepository;
    private final CustomerRepository customerRepository;
    private final ApplicationEventPublisher eventPublisher;

    public LoanService(
            LoanRepository loanRepository,
            CustomerRepository customerRepository,
            ApplicationEventPublisher eventPublisher) {
        this.loanRepository = loanRepository;
        this.customerRepository = customerRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public LoanResponse applyLoan(
            String email,
            LoanApplicationRequest request) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        if (request.getLoanAmount() == null
                || request.getLoanAmount().compareTo(
                        new BigDecimal("10000")) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Minimum loan amount is 10000");
        }

        if (request.getTenureMonths() == null
                || request.getTenureMonths() < 6
                || request.getTenureMonths() > 360) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Loan tenure must be between 6 and 360 months");
        }

        String loanType = request.getLoanType()
                .trim().toUpperCase(Locale.ROOT);

        BigDecimal interestRate;

        switch (loanType) {
            case "PERSONAL":
                interestRate = new BigDecimal("12.50");
                break;
            case "HOME":
                interestRate = new BigDecimal("8.50");
                break;
            case "EDUCATION":
                interestRate = new BigDecimal("9.00");
                break;
            default:
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Allowed loan types: PERSONAL, HOME, EDUCATION");
        }

        Loan loan = new Loan();

        loan.setLoanType(loanType);
        loan.setLoanAmount(request.getLoanAmount()
                .setScale(2, RoundingMode.HALF_UP));
        loan.setInterestRate(interestRate);
        loan.setTenureMonths(request.getTenureMonths());

        loan.setMonthlyEmi(calculateEmi(
                request.getLoanAmount(),
                interestRate,
                request.getTenureMonths()));

        loan.setStatus("PENDING");
        loan.setApplicationDate(LocalDateTime.now());
        loan.setCustomer(customer);
        loan.setRemarks("Application submitted successfully");

        Loan savedLoan = loanRepository.save(loan);

        // Publish event after successful loan save.
        eventPublisher.publishEvent(
                new LoanApplicationSubmittedEvent(
                        savedLoan.getId(),
                        customer.getId(),
                        customer.getEmail(),
                        savedLoan.getLoanType(),
                        savedLoan.getLoanAmount(),
                        savedLoan.getApplicationDate()
                )
        );

        return convertToResponse(savedLoan);
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> getMyLoans(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return loanRepository
                .findByCustomerIdOrderByApplicationDateDesc(customer.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public LoanResponse getLoanById(String email, Long loanId) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Loan not found"));

        if (!loan.getCustomer().getId().equals(customer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another customer's loan");
        }

        return convertToResponse(loan);
    }

    // ADMIN: View all loan applications
    @Transactional(readOnly = true)
    public List<LoanResponse> getAllLoans() {

        return loanRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: View pending loan applications
    @Transactional(readOnly = true)
    public List<LoanResponse> getPendingLoans() {

        return loanRepository.findByStatus("PENDING")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: Approve or reject a pending loan
    @Transactional
    public LoanResponse decideLoan(
            Long loanId,
            LoanDecisionRequest request) {

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Loan not found"));

        if (!"PENDING".equals(loan.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending loans can be approved or rejected");
        }

        String decision = request.getStatus()
                .trim().toUpperCase(Locale.ROOT);

        if (!decision.equals("APPROVED")
                && !decision.equals("REJECTED")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Decision must be APPROVED or REJECTED");
        }

        loan.setStatus(decision);
        loan.setDecisionDate(LocalDateTime.now());

        if (request.getRemarks() == null
                || request.getRemarks().isBlank()) {
            loan.setRemarks("Loan " + decision.toLowerCase(Locale.ROOT));
        } else {
            loan.setRemarks(request.getRemarks().trim());
        }

        return convertToResponse(loanRepository.save(loan));
    }

    private BigDecimal calculateEmi(
            BigDecimal principal,
            BigDecimal annualInterestRate,
            int tenureMonths) {

        double monthlyRate = annualInterestRate.doubleValue() / 1200.0;
        double amount = principal.doubleValue();
        double factor = Math.pow(1 + monthlyRate, tenureMonths);
        double emi = amount * monthlyRate * factor / (factor - 1);

        return BigDecimal.valueOf(emi)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private LoanResponse convertToResponse(Loan loan) {

        return new LoanResponse(
                loan.getId(),
                loan.getLoanType(),
                loan.getLoanAmount(),
                loan.getInterestRate(),
                loan.getTenureMonths(),
                loan.getMonthlyEmi(),
                loan.getStatus(),
                loan.getApplicationDate(),
                loan.getDecisionDate(),
                loan.getRemarks()
        );
    }
}
