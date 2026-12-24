
package com.intellibank.backend.service;

import com.intellibank.backend.dto.AuthResponse;
import com.intellibank.backend.dto.LoginRequest;
import com.intellibank.backend.dto.RegisterRequest;
import com.intellibank.backend.entity.Customer;
import com.intellibank.backend.repository.CustomerRepository;
import com.intellibank.backend.security.JwtUtil;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {

        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest request) {

        if (customerRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email is already registered"
            );
        }

        Customer customer = new Customer();

        customer.setFullName(request.getFullName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setAddress(request.getAddress());
        customer.setPassword(
            passwordEncoder.encode(request.getPassword())
        );

        // Public registration always creates CUSTOMER role.
        customer.setRole("CUSTOMER");

        Customer savedCustomer = customerRepository.save(customer);

        String token = jwtUtil.generateToken(
            savedCustomer.getEmail(),
            savedCustomer.getRole()
        );

        return new AuthResponse(
            "Registration successful",
            token,
            savedCustomer.getId(),
            savedCustomer.getFullName(),
            savedCustomer.getEmail(),
            savedCustomer.getRole()
        );
    }

    public AuthResponse login(LoginRequest request) {

        Customer customer = customerRepository
            .findByEmail(request.getEmail())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            ));

        if (customer.getPassword() == null ||
                !passwordEncoder.matches(
                    request.getPassword(),
                    customer.getPassword()
                )) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            );
        }

        String token = jwtUtil.generateToken(
            customer.getEmail(),
            customer.getRole()
        );

        return new AuthResponse(
            "Login successful",
            token,
            customer.getId(),
            customer.getFullName(),
            customer.getEmail(),
            customer.getRole()
        );
    }
}
