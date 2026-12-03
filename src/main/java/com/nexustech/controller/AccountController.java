package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.request.RequestUpdateAccountInforDTO;
import com.nexustech.dto.response.ResponseCreateNewAccountDTO;
import com.nexustech.dto.response.ResponseGetAccountInfoDTO;
import com.nexustech.service.AccountService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping("/create")
    public ResponseEntity<ResponseCreateNewAccountDTO> createNewAccount(
            @Valid @RequestBody RequestCreateNewAccountDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountService.createNewAccount(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseGetAccountInfoDTO>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccountInfo());
    }

    @GetMapping(params = "email")
    public ResponseEntity<ResponseGetAccountInfoDTO> getAccountInfoByEmail(@RequestParam String email) {
        return ResponseEntity.ok().header("X-Total-Count", "value")
                .body(accountService.getAccountInfoByEmail(email));
    }

    @PutMapping("/edit/{id}")
    public ResponseEntity<?> updateAccountInfor(
            @PathVariable("id") long id,
            @RequestBody @Valid RequestUpdateAccountInforDTO requestUpdate) {
        return ResponseEntity.ok(accountService.updateAccountInfor(requestUpdate, id));
    }

}
