
package com.intellibank.backend.repository;

import com.intellibank.backend.entity.Loan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByCustomerIdOrderByApplicationDateDesc(Long customerId);

    List<Loan> findByStatus(String status);

}
