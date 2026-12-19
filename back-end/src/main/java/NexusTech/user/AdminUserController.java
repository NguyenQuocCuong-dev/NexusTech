package NexusTech.user;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.common.ApiResponse;
import NexusTech.user.dto.AdminUserSummary;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AdminUserSummary>>> listUsers() {
        return ResponseEntity.ok(ApiResponse.ok(userService.listAdminUsers()));
    }
}
