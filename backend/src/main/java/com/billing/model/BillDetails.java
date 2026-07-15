package com.billing.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class BillDetails {
    private Integer billId;
    private LocalDate billDate;
    private Integer customerId;
    private String customerName;
    private String customerPhone;
    private List<LineItem> items;
    private BigDecimal grandTotal;

    public BillDetails() {}

    public BillDetails(Integer billId, LocalDate billDate, Integer customerId, String customerName, String customerPhone, List<LineItem> items, BigDecimal grandTotal) {
        this.billId = billId;
        this.billDate = billDate;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.items = items;
        this.grandTotal = grandTotal;
    }

    public Integer getBillId() {
        return billId;
    }

    public void setBillId(Integer billId) {
        this.billId = billId;
    }

    public LocalDate getBillDate() {
        return billDate;
    }

    public void setBillDate(LocalDate billDate) {
        this.billDate = billDate;
    }

    public Integer getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Integer customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public List<LineItem> getItems() {
        return items;
    }

    public void setItems(List<LineItem> items) {
        this.items = items;
    }

    public BigDecimal getGrandTotal() {
        return grandTotal;
    }

    public void setGrandTotal(BigDecimal grandTotal) {
        this.grandTotal = grandTotal;
    }

    public static class LineItem {
        private Integer itemId;
        private String itemName;
        private BigDecimal pricePerUnit;
        private Integer quantity;
        private BigDecimal totalPrice;

        public LineItem() {}

        public LineItem(Integer itemId, String itemName, BigDecimal pricePerUnit, Integer quantity, BigDecimal totalPrice) {
            this.itemId = itemId;
            this.itemName = itemName;
            this.pricePerUnit = pricePerUnit;
            this.quantity = quantity;
            this.totalPrice = totalPrice;
        }

        public Integer getItemId() {
            return itemId;
        }

        public void setItemId(Integer itemId) {
            this.itemId = itemId;
        }

        public String getItemName() {
            return itemName;
        }

        public void setItemName(String itemName) {
            this.itemName = itemName;
        }

        public BigDecimal getPricePerUnit() {
            return pricePerUnit;
        }

        public void setPricePerUnit(BigDecimal pricePerUnit) {
            this.pricePerUnit = pricePerUnit;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public BigDecimal getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(BigDecimal totalPrice) {
            this.totalPrice = totalPrice;
        }
    }
}
