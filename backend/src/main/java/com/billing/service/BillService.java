package com.billing.service;

import com.billing.model.Bill;
import com.billing.model.BillDetails;
import com.billing.model.BillItemRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.List;

@Service
public class BillService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Transactional
    public Bill createBill(Integer customerId, LocalDate billDate) {
        if (customerId == null) {
            throw new IllegalArgumentException("Customer ID is required");
        }
        if (billDate == null) {
            billDate = LocalDate.now();
        }

        String sql = "INSERT INTO bills (customer_id, bill_date) VALUES (?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        final LocalDate finalDate = billDate;
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, customerId);
            ps.setDate(2, Date.valueOf(finalDate));
            return ps;
        }, keyHolder);

        Bill bill = new Bill();
        if (keyHolder.getKey() != null) {
            bill.setBillId(keyHolder.getKey().intValue());
        }
        bill.setCustomerId(customerId);
        bill.setBillDate(billDate);
        return bill;
    }

    @Transactional
    public void addItemsToBill(int billId, List<BillItemRequest> items) {
        if (items == null || items.isEmpty()) {
            return;
        }

        String sql = "INSERT INTO bill_items (bill_id, item_id, quantity) VALUES (?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)";

        for (BillItemRequest item : items) {
            if (item.getItemId() == null || item.getQuantity() == null || item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Invalid item ID or quantity");
            }
            jdbcTemplate.update(sql, billId, item.getItemId(), item.getQuantity());
        }
    }

    public BillDetails getBillDetails(int billId) {
        // 1. Fetch main bill info and customer details
        String billSql = "SELECT b.bill_id, b.bill_date, b.customer_id, c.name AS customer_name, c.phone AS customer_phone " +
                         "FROM bills b " +
                         "JOIN customers c ON b.customer_id = c.customer_id " +
                         "WHERE b.bill_id = ?";
        
        List<BillDetails> results = jdbcTemplate.query(billSql, (rs, rowNum) -> {
            BillDetails details = new BillDetails();
            details.setBillId(rs.getInt("bill_id"));
            details.setBillDate(rs.getDate("bill_date").toLocalDate());
            details.setCustomerId(rs.getInt("customer_id"));
            details.setCustomerName(rs.getString("customer_name"));
            details.setCustomerPhone(rs.getString("customer_phone"));
            return details;
        }, billId);

        if (results.isEmpty()) {
            throw new IllegalArgumentException("Bill not found with ID: " + billId);
        }

        BillDetails billDetails = results.get(0);

        // 2. Fetch all bill items (with JOIN query to get item details)
        String itemsSql = "SELECT bi.item_id, i.item_name, i.price_per_unit, bi.quantity, " +
                          "(i.price_per_unit * bi.quantity) AS total_price " +
                          "FROM bill_items bi " +
                          "JOIN items i ON bi.item_id = i.item_id " +
                          "WHERE bi.bill_id = ?";

        List<BillDetails.LineItem> lineItems = jdbcTemplate.query(itemsSql, (rs, rowNum) -> new BillDetails.LineItem(
                rs.getInt("item_id"),
                rs.getString("item_name"),
                rs.getBigDecimal("price_per_unit"),
                rs.getInt("quantity"),
                rs.getBigDecimal("total_price")
        ), billId);

        billDetails.setItems(lineItems);

        // 3. Compute the Grand Total
        BigDecimal grandTotal = lineItems.stream()
                .map(BillDetails.LineItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        billDetails.setGrandTotal(grandTotal);

        return billDetails;
    }

    // Helper method to fetch all bills for general reporting / dashboard overview
    public List<BillDetails> getAllBills() {
        String sql = "SELECT b.bill_id, b.bill_date, b.customer_id, c.name AS customer_name, c.phone AS customer_phone " +
                     "FROM bills b " +
                     "JOIN customers c ON b.customer_id = c.customer_id " +
                     "ORDER BY b.bill_id DESC";
        
        List<BillDetails> bills = jdbcTemplate.query(sql, (rs, rowNum) -> {
            BillDetails details = new BillDetails();
            details.setBillId(rs.getInt("bill_id"));
            details.setBillDate(rs.getDate("bill_date").toLocalDate());
            details.setCustomerId(rs.getInt("customer_id"));
            details.setCustomerName(rs.getString("customer_name"));
            details.setCustomerPhone(rs.getString("customer_phone"));
            return details;
        });

        for (BillDetails bill : bills) {
            String totalSql = "SELECT COALESCE(SUM(i.price_per_unit * bi.quantity), 0) " +
                              "FROM bill_items bi " +
                              "JOIN items i ON bi.item_id = i.item_id " +
                              "WHERE bi.bill_id = ?";
            BigDecimal grandTotal = jdbcTemplate.queryForObject(totalSql, BigDecimal.class, bill.getBillId());
            bill.setGrandTotal(grandTotal);
        }

        return bills;
    }
}
