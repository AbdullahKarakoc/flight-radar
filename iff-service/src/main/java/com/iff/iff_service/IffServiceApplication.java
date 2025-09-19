package com.iff.iff_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class IffServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(IffServiceApplication.class, args);
	}

}
