package com.example.backend;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/partners")
@CrossOrigin(origins = "*")
public class PartnerInquiryController {

    @PostMapping("/inquiry")
    public Map<String, Object> submitInquiry(@RequestBody Map<String, String> payload) {
        Map<String, Object> res = new HashMap<>();
        res.put("received", true);
        res.put("company", payload.getOrDefault("company", "Unknown"));
        res.put("message", "Inquiry received successfully");
        return res;
    }
}