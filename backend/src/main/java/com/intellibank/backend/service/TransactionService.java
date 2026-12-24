
package com.intellibank.backend.service;

import com.intellibank.backend.entity.Account;
import com.intellibank.backend.entity.Transaction;
import com.intellibank.backend.repository.AccountRepository;
import com.intellibank.backend.repository.TransactionRepository;
import com.intellibank.backend.workflow.event.TransactionCompletedEvent;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final ApplicationEventPublisher eventPublisher;

    public TransactionService(
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            ApplicationEventPublisher eventPublisher) {

        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.eventPublisher = eventPublisher;
    }

    // Deposit
    @Transactional
    public Transaction deposit(String accountNumber, BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Invalid deposit amount");
        }

        Account account = accountRepository
                .findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        account.setBalance(account.getBalance().add(amount));
        accountRepository.save(account);

        Transaction transaction = new Transaction();
        transaction.setTransactionType("DEPOSIT");
        transaction.setAmount(amount);
        transaction.setStatus("SUCCESS");
        transaction.setTransactionDate(LocalDateTime.now());
        transaction.setAccount(account);

        Transaction savedTransaction =
                transactionRepository.save(transaction);

        publishTransactionEvent(savedTransaction);

        return savedTransaction;
    }

    // Withdrawal
    @Transactional
    public Transaction withdraw(String accountNumber, BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Invalid withdrawal amount");
        }

        Account account = accountRepository
                .findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);

        Transaction transaction = new Transaction();
        transaction.setTransactionType("WITHDRAWAL");
        transaction.setAmount(amount);
        transaction.setStatus("SUCCESS");
        transaction.setTransactionDate(LocalDateTime.now());
        transaction.setAccount(account);

        Transaction savedTransaction =
                transactionRepository.save(transaction);

        publishTransactionEvent(savedTransaction);

        return savedTransaction;
    }

    // Money Transfer
    @Transactional
    public List<Transaction> transfer(
            String fromAccountNumber,
            String toAccountNumber,
            BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Invalid transfer amount");
        }

        if (fromAccountNumber.equals(toAccountNumber)) {
            throw new RuntimeException("Cannot transfer to same account");
        }

        Account fromAccount = accountRepository
                .findByAccountNumber(fromAccountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Source account not found"));

        Account toAccount = accountRepository
                .findByAccountNumber(toAccountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Destination account not found"));

        if (!"ACTIVE".equals(fromAccount.getStatus())
                || !"ACTIVE".equals(toAccount.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        // Deduct money from sender
        fromAccount.setBalance(
                fromAccount.getBalance().subtract(amount));

        // Add money to receiver
        toAccount.setBalance(
                toAccount.getBalance().add(amount));

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        // Sender transaction
        Transaction debit = new Transaction();
        debit.setTransactionType("TRANSFER_OUT");
        debit.setAmount(amount);
        debit.setStatus("SUCCESS");
        debit.setTransactionDate(LocalDateTime.now());
        debit.setAccount(fromAccount);

        // Receiver transaction
        Transaction credit = new Transaction();
        credit.setTransactionType("TRANSFER_IN");
        credit.setAmount(amount);
        credit.setStatus("SUCCESS");
        credit.setTransactionDate(LocalDateTime.now());
        credit.setAccount(toAccount);

        Transaction savedDebit = transactionRepository.save(debit);
        Transaction savedCredit = transactionRepository.save(credit);

        // Publish separate workflow events
        publishTransactionEvent(savedDebit);
        publishTransactionEvent(savedCredit);

        return List.of(savedDebit, savedCredit);
    }

    // Transaction History
    public List<Transaction> getTransactionHistory(Long accountId) {

        return transactionRepository.findByAccountId(accountId);
    }

    // Publish transaction event
    private void publishTransactionEvent(Transaction transaction) {

        eventPublisher.publishEvent(
                new TransactionCompletedEvent(
                        transaction.getId(),
                        transaction.getAccount().getId(),
                        transaction.getTransactionType(),
                        transaction.getAmount(),
                        transaction.getTransactionDate()
                )
        );
    }
}
