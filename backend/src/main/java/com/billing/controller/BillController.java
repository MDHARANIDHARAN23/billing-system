package com.billing.controller;

import com.billing.model.Bill;
import com.billing.model.BillDetails;
import com.billing.model.BillItemRequest;
import com.billing.service.BillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillService billService;

    // Helper request body for bill creation
    public static class BillCreateRequest {
        private Integer customerId;
        private String billDate; // Accept string for easier serialization, parse to LocalDate

        public Integer getCustomerId() {
            return customerId;
        }

        public void setCustomerId(Integer customerId) {
            this.customerId = customerId;
        }

        public String getBillDate() {
            return billDate;
        }

        public void setBillDate(String billDate) {
            this.billDate = billDate;
        }
    }

    @PostMapping
    public ResponseEntity<?> createBill(@RequestBody BillCreateRequest request) {
        try {
            LocalDate date = request.getBillDate() != null && !request.getBillDate().isEmpty()
                    ? LocalDate.parse(request.getBillDate())
                    : LocalDate.now();
            Bill bill = billService.createBill(request.getCustomerId(), date);
            return ResponseEntity.ok(bill);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("An error occurred while creating the bill: " + e.getMessage());
        }
    }

    @PostMapping("/{billId}/items")
    public ResponseEntity<?> addItemsToBill(@PathVariable("billId") int billId, @RequestBody List<BillItemRequest> items) {
        try {
            billService.addItemsToBill(billId, items);
            return ResponseEntity.ok("Items added to bill successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("An error occurred while adding items to the bill: " + e.getMessage());
        }
    }

    @GetMapping("/{billId}")
    public ResponseEntity<?> getBillDetails(@PathVariable("billId") int billId) {
        try {
            BillDetails details = billService.getBillDetails(billId);
            return ResponseEntity.ok(details);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("An error occurred while fetching bill details: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<BillDetails>> getAllBills() {
        return ResponseEntity.ok(billService.getAllBills());
    }
}
