
package com.intellibank.backend.controller;

import com.intellibank.backend.entity.Transaction;
import com.intellibank.backend.service.TransactionService;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // Deposit
    @PostMapping("/deposit/{accountNumber}")
    public Transaction deposit(
            @PathVariable String accountNumber,
            @RequestParam BigDecimal amount) {

        return transactionService.deposit(accountNumber, amount);
    }

    // Withdrawal
    @PostMapping("/withdraw/{accountNumber}")
    public Transaction withdraw(
            @PathVariable String accountNumber,
            @RequestParam BigDecimal amount) {

        return transactionService.withdraw(accountNumber, amount);
    }

    // Money Transfer
    @PostMapping("/transfer")
    public List<Transaction> transfer(
            @RequestParam String fromAccount,
            @RequestParam String toAccount,
            @RequestParam BigDecimal amount) {

        return transactionService.transfer(
                fromAccount,
                toAccount,
                amount
        );
    }

    // Transaction History
    @GetMapping("/history/{accountId}")
    public List<Transaction> getTransactionHistory(
            @PathVariable Long accountId) {

        return transactionService.getTransactionHistory(accountId);
    }
}
