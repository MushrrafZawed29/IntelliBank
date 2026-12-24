
package com.intellibank.backend.repository;

import com.intellibank.backend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    List<Transaction> findByAccountId(Long accountId);

    List<Transaction> findByAccountCustomerIdOrderByTransactionDateDesc(
            Long customerId
    );
}
