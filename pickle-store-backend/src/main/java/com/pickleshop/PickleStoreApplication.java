package com.pickleshop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class PickleStoreApplication {
    public static void main(String[] args) {
        SpringApplication.run(PickleStoreApplication.class, args);
        System.out.println("🥒 Homemade Pickle Store Backend started on http://localhost:8080/api");
    }
}
