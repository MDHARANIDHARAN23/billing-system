package com.billing.service;

import com.billing.model.Item;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Item> itemRowMapper = (rs, rowNum) -> new Item(
            rs.getInt("item_id"),
            rs.getString("item_name"),
            rs.getBigDecimal("price_per_unit")
    );

    public List<Item> getAllItems() {
        String sql = "SELECT item_id, item_name, price_per_unit FROM items";
        return jdbcTemplate.query(sql, itemRowMapper);
    }

    public Item addItem(Item item) {
        if (item.getItemId() == null) {
            throw new IllegalArgumentException("Item ID (Barcode) is required");
        }
        if (item.getItemName() == null || item.getItemName().trim().isEmpty()) {
            throw new IllegalArgumentException("Item name cannot be empty");
        }
        if (item.getPricePerUnit() == null || item.getPricePerUnit().doubleValue() < 0) {
            throw new IllegalArgumentException("Price must be non-negative");
        }

        String sql = "INSERT INTO items (item_id, item_name, price_per_unit) VALUES (?, ?, ?)";
        jdbcTemplate.update(sql, item.getItemId(), item.getItemName(), item.getPricePerUnit());
        return item;
    }

    public void deleteItem(int id) {
        String sql = "DELETE FROM items WHERE item_id = ?";
        jdbcTemplate.update(sql, id);
    }

    public Item updateItem(int id, Item item) {
        if (item.getItemName() == null || item.getItemName().trim().isEmpty()) {
            throw new IllegalArgumentException("Item name cannot be empty");
        }
        if (item.getPricePerUnit() == null || item.getPricePerUnit().doubleValue() < 0) {
            throw new IllegalArgumentException("Price must be non-negative");
        }

        String sql = "UPDATE items SET item_name = ?, price_per_unit = ? WHERE item_id = ?";
        int rows = jdbcTemplate.update(sql, item.getItemName(), item.getPricePerUnit(), id);
        if (rows == 0) {
            throw new IllegalArgumentException("Item not found with ID: " + id);
        }
        item.setItemId(id);
        return item;
    }
}
