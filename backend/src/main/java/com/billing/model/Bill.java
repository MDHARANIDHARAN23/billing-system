package com.billing.model;

import java.time.LocalDate;

public class Bill {
    private Integer billId;
    private Integer customerId;
    private LocalDate billDate;

    public Bill() {}

    public Bill(Integer billId, Integer customerId, LocalDate billDate) {
        this.billId = billId;
        this.customerId = customerId;
        this.billDate = billDate;
    }

    public Integer getBillId() {
        return billId;
    }

    public void setBillId(Integer billId) {
        this.billId = billId;
    }

    public Integer getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Integer customerId) {
        this.customerId = customerId;
    }

    public LocalDate getBillDate() {
        return billDate;
    }

    public void setBillDate(LocalDate billDate) {
        this.billDate = billDate;
    }
}
