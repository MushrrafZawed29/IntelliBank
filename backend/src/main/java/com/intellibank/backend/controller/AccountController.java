
package com.intellibank.backend.controller;

import com.intellibank.backend.entity.Account;
import com.intellibank.backend.service.AccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // Create Account
    @PostMapping("/customer/{customerId}")
    public Account createAccount(
            @PathVariable Long customerId,
            @RequestParam String accountType) {

        return accountService.createAccount(customerId, accountType);
    }

    // Get All Accounts
    @GetMapping
    public List<Account> getAllAccounts() {
        return accountService.getAllAccounts();
    }

    // Get Account By Number
    @GetMapping("/{accountNumber}")
    public ResponseEntity<Account> getAccountByNumber(
            @PathVariable String accountNumber) {

        return accountService.getAccountByNumber(accountNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Balance Enquiry
    @GetMapping("/{accountNumber}/balance")
    public ResponseEntity<BigDecimal> getAccountBalance(
            @PathVariable String accountNumber) {

        BigDecimal balance =
                accountService.getAccountBalance(accountNumber);

        return ResponseEntity.ok(balance);
    }
}
