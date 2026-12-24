
package com.intellibank.backend.service;

import com.intellibank.backend.dto.DashboardResponse;
import com.intellibank.backend.entity.Account;
import com.intellibank.backend.entity.Customer;
import com.intellibank.backend.entity.Transaction;
import com.intellibank.backend.repository.AccountRepository;
import com.intellibank.backend.repository.CustomerRepository;
import com.intellibank.backend.repository.TransactionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public DashboardService(
            CustomerRepository customerRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        List<Account> accounts =
                accountRepository.findByCustomerId(customer.getId());

        List<Transaction> transactions =
                transactionRepository
                        .findByAccountCustomerIdOrderByTransactionDateDesc(
                                customer.getId());

        BigDecimal totalBalance = BigDecimal.ZERO;
        BigDecimal savingsBalance = BigDecimal.ZERO;
        BigDecimal currentBalance = BigDecimal.ZERO;
        BigDecimal totalDeposits = BigDecimal.ZERO;
        BigDecimal totalWithdrawals = BigDecimal.ZERO;

        for (Account account : accounts) {
            BigDecimal balance = account.getBalance() == null
                    ? BigDecimal.ZERO : account.getBalance();

            totalBalance = totalBalance.add(balance);

            String accountType = account.getAccountType() == null
                    ? "" : account.getAccountType().toUpperCase(Locale.ROOT);

            if (accountType.equals("SAVINGS")
                    || accountType.equals("SAVING")) {
                savingsBalance = savingsBalance.add(balance);
            } else if (accountType.equals("CURRENT")) {
                currentBalance = currentBalance.add(balance);
            }
        }

        for (Transaction transaction : transactions) {

            if (!"SUCCESS".equalsIgnoreCase(transaction.getStatus())
                    || transaction.getAmount() == null) {
                continue;
            }

            String type = transaction.getTransactionType() == null
                    ? "" : transaction.getTransactionType()
                            .toUpperCase(Locale.ROOT);

            if (type.equals("DEPOSIT")) {
                totalDeposits = totalDeposits.add(transaction.getAmount());
            } else if (type.equals("WITHDRAWAL")) {
                totalWithdrawals =
                        totalWithdrawals.add(transaction.getAmount());
            }
        }

        List<DashboardResponse.AccountSummary> accountSummaries =
                accounts.stream()
                        .map(account -> new DashboardResponse.AccountSummary(
                                account.getId(),
                                account.getAccountNumber(),
                                account.getAccountType(),
                                account.getBalance(),
                                account.getStatus()))
                        .toList();

        List<DashboardResponse.TransactionSummary> recentTransactions =
                transactions.stream()
                        .limit(10)
                        .map(transaction ->
                                new DashboardResponse.TransactionSummary(
                                        transaction.getId(),
                                        transaction.getTransactionType(),
                                        transaction.getAmount(),
                                        transaction.getStatus(),
                                        transaction.getAccount() == null
                                                ? null
                                                : transaction.getAccount()
                                                        .getAccountNumber(),
                                        transaction.getTransactionDate() == null
                                                ? null
                                                : transaction.getTransactionDate()
                                                        .toString()))
                        .toList();

        DashboardResponse response = new DashboardResponse();

        response.setCustomerId(customer.getId());
        response.setCustomerName(customer.getFullName());
        response.setTotalBalance(totalBalance);
        response.setTotalAccounts(accounts.size());
        response.setSavingsBalance(savingsBalance);
        response.setCurrentBalance(currentBalance);
        response.setTotalDeposits(totalDeposits);
        response.setTotalWithdrawals(totalWithdrawals);
        response.setAccounts(accountSummaries);
        response.setRecentTransactions(recentTransactions);

        return response;
    }
}
