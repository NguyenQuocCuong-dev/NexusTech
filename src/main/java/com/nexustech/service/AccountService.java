package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.request.RequestUpdateAccountInforDTO;
import com.nexustech.dto.response.ResponseCreateNewAccountDTO;
import com.nexustech.dto.response.ResponseGetAccountInfoDTO;
import com.nexustech.enums.AccountStatusEnum;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.AccountMapper;
import com.nexustech.model.Account;
import com.nexustech.repository.AccountRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountMapper accountMapper;

    @Transactional
    public ResponseCreateNewAccountDTO createNewAccount(RequestCreateNewAccountDTO request) {
        if (accountRepository.existsByEmail(request.email())) {
            throw new ResourceAlreadyExistsException("Email is already in use!");
        }
        if (request.phone() != null && !request.phone().isBlank() && accountRepository.existsByPhone(request.phone())) {
            throw new ResourceAlreadyExistsException("Phone number is already in use!");
        }

        Account newAccount = accountMapper.toAccount(request);
        newAccount.setPasswordHash(passwordEncoder.encode(request.password()));

        Account savedAccount = accountRepository.save(newAccount);
        return accountMapper.toResponseCreateNewAccountDTO(savedAccount);
    }

    @Transactional(readOnly = true)
    public List<ResponseGetAccountInfoDTO> getAllAccountInfo() {
        return accountRepository.findAll()
                .stream()
                .map(accountMapper::toAccountInfo)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseGetAccountInfoDTO getAccountInfoByEmail(String email) {
        return accountRepository.findByEmail(email)
                .map(accountMapper::toAccountInfo)
                .orElseThrow(() -> new ResourceNotFoundException("Account with email '" + email + "' does not exist!"));
    }

    @Transactional
    public ResponseGetAccountInfoDTO updateAccountInfor(RequestUpdateAccountInforDTO account, long id) {
        Account savedAccount = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found!"));

        if (account.email() != null && !account.email().equals(savedAccount.getEmail())
                && accountRepository.existsByEmail(account.email())) {
            throw new ResourceAlreadyExistsException("Email is already in use!");
        }

        if (account.phone() != null && !account.phone().isBlank()
                && !account.phone().equals(savedAccount.getPhone())
                && accountRepository.existsByPhone(account.phone())) {
            throw new ResourceAlreadyExistsException("Phone number is already in use!");
        }

        savedAccount.setUpdatedAt(LocalDateTime.now());
        accountMapper.updateAccount(savedAccount, account);
        Account updatedAccount = accountRepository.save(savedAccount);

        return accountMapper.toAccountInfo(updatedAccount);
    }

    @Transactional
    public void deleteAccount(long id) {
        Account savedAccount = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found!"));

        savedAccount.setStatus(AccountStatusEnum.DELETED);

        accountRepository.save(savedAccount);
    }

    // chỉ phục vụ cho việc tạo ở backend - không trả dữ liệu cho frontend
    @Transactional(readOnly = true)
    public Account getAccount(Long id) {
        return accountRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Account isn't exist!"));
    }

    @Transactional
    public Account createAccount(RequestCreateNewAccountDTO request) {
        if (accountRepository.existsByEmail(request.email())) {
            throw new ResourceAlreadyExistsException("Email is already in use!");
        }
        if (request.phone() != null && !request.phone().isBlank() && accountRepository.existsByPhone(request.phone())) {
            throw new ResourceAlreadyExistsException("Phone number is already in use!");
        }

        Account newAccount = accountMapper.toAccount(request);
        newAccount.setPasswordHash(passwordEncoder.encode(request.password()));
        return accountRepository.save(newAccount);
    }
}
