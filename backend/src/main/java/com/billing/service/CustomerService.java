package com.billing.service;

import com.billing.model.Customer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;

@Service
public class CustomerService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Customer> customerRowMapper = (rs, rowNum) -> new Customer(
            rs.getInt("customer_id"),
            rs.getString("name"),
            rs.getString("phone")
    );

    public List<Customer> getAllCustomers() {
        String sql = "SELECT customer_id, name, phone FROM customers";
        return jdbcTemplate.query(sql, customerRowMapper);
    }

    public Customer addCustomer(Customer customer) {
        // Validation: 10-digit phone number check
        if (customer.getPhone() == null || !customer.getPhone().matches("^\\d{10}$")) {
            throw new IllegalArgumentException("Phone number must be exactly 10 digits");
        }

        if (customer.getName() == null || customer.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name cannot be empty");
        }

        String sql = "INSERT INTO customers (name, phone) VALUES (?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, customer.getName());
            ps.setString(2, customer.getPhone());
            return ps;
        }, keyHolder);

        if (keyHolder.getKey() != null) {
            customer.setCustomerId(keyHolder.getKey().intValue());
        }

        return customer;
    }
}
