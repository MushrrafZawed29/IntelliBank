
package com.intellibank.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardResponse {

    private Long customerId;
    private String customerName;
    private BigDecimal totalBalance;
    private int totalAccounts;
    private BigDecimal savingsBalance;
    private BigDecimal currentBalance;
    private BigDecimal totalDeposits;
    private BigDecimal totalWithdrawals;
    private List<AccountSummary> accounts;
    private List<TransactionSummary> recentTransactions;

    public DashboardResponse() {
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public BigDecimal getTotalBalance() {
        return totalBalance;
    }

    public void setTotalBalance(BigDecimal totalBalance) {
        this.totalBalance = totalBalance;
    }

    public int getTotalAccounts() {
        return totalAccounts;
    }

    public void setTotalAccounts(int totalAccounts) {
        this.totalAccounts = totalAccounts;
    }

    public BigDecimal getSavingsBalance() {
        return savingsBalance;
    }

    public void setSavingsBalance(BigDecimal savingsBalance) {
        this.savingsBalance = savingsBalance;
    }

    public BigDecimal getCurrentBalance() {
        return currentBalance;
    }

    public void setCurrentBalance(BigDecimal currentBalance) {
        this.currentBalance = currentBalance;
    }

    public BigDecimal getTotalDeposits() {
        return totalDeposits;
    }

    public void setTotalDeposits(BigDecimal totalDeposits) {
        this.totalDeposits = totalDeposits;
    }

    public void setTotalWithdrawals(BigDecimal totalWithdrawals) {
        this.totalWithdrawals = totalWithdrawals;
    }

    public BigDecimal getTotalWithdrawals() {
        return totalWithdrawals;
    }

    public List<AccountSummary> getAccounts() {
        return accounts;
    }

    public void setAccounts(List<AccountSummary> accounts) {
        this.accounts = accounts;
    }

    public List<TransactionSummary> getRecentTransactions() {
        return recentTransactions;
    }

    public void setRecentTransactions(
            List<TransactionSummary> recentTransactions) {
        this.recentTransactions = recentTransactions;
    }

    public static class AccountSummary {

        private Long id;
        private String accountNumber;
        private String accountType;
        private BigDecimal balance;
        private String status;

        public AccountSummary() {
        }

        public AccountSummary(
                Long id,
                String accountNumber,
                String accountType,
                BigDecimal balance,
                String status) {
            this.id = id;
            this.accountNumber = accountNumber;
            this.accountType = accountType;
            this.balance = balance;
            this.status = status;
        }

        public Long getId() {
            return id;
        }

        public String getAccountNumber() {
            return accountNumber;
        }

        public String getAccountType() {
            return accountType;
        }

        public BigDecimal getBalance() {
            return balance;
        }

        public String getStatus() {
            return status;
        }
    }

    public static class TransactionSummary {

        private Long id;
        private String transactionType;
        private BigDecimal amount;
        private String status;
        private String accountNumber;
        private String transactionDate;

        public TransactionSummary() {
        }

        public TransactionSummary(
                Long id,
                String transactionType,
                BigDecimal amount,
                String status,
                String accountNumber,
                String transactionDate) {
            this.id = id;
            this.transactionType = transactionType;
            this.amount = amount;
            this.status = status;
            this.accountNumber = accountNumber;
            this.transactionDate = transactionDate;
        }

        public Long getId() {
            return id;
        }

        public String getTransactionType() {
            return transactionType;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public String getStatus() {
            return status;
        }

        public String getAccountNumber() {
            return accountNumber;
        }

        public String getTransactionDate() {
            return transactionDate;
        }
    }
}
