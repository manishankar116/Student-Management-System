package com.sms.sms.Controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api")
public class TestController {

    @GetMapping("/data")
    public Map<String, String> getData() {
        Map<String, String> map = new HashMap<>();
        map.put("name", "Mani");
        map.put("course", "CS");
        return map;
    }
}