package com.nexustech.flow;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.nexustech.dto.request.RequestCreateCustomerAddressDTO;
import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.request.RequestUpdateCustomerAddressDTO;

import tools.jackson.databind.JsonNode;

class CustomerFlowTest extends BaseFlowTest {

    @Test
    @DisplayName("Luồng đầy đủ: Tạo Customer -> Tra cứu -> Thêm/Sửa/Xóa Địa chỉ")
    void fullCustomerAndAddressFlow() throws Exception {
        String suffix = uniqueSuffix();
        String userName = "flow_user_" + suffix;
        String email = "flow_" + suffix + "@nexustech.test";

        // 1. Tạo Customer mới
        var createCustomerReq = new RequestCreateNewAccountDTO(
                userName,
                email,
                "Secret123!",
                "0901234567"
        );

        var createCustomerRes = postJson("/customers/create", createCustomerReq)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        JsonNode customerJson = parseJson(createCustomerRes);
        Long customerId = customerJson.get("id").asLong();
        assertThat(customerId).isPositive();

        // 2. Lấy Customer theo ID
        getRequest("/customers?id={id}", customerId)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(customerId));

        // 3. Lấy Customer theo Email
        getRequest("/customers?email={email}", email)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(customerId));

        // 4. Tạo CustomerAddress gắn với customerId vừa tạo
        var createAddrReq = new RequestCreateCustomerAddressDTO(
                customerId,
                "Nguyen Van Test",
                "0901234567",
                "123 Le Loi, Quan 1, TP.HCM",
                true
        );

        var createAddrRes = postJson("/customer-addresses", createAddrReq)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.customerId").value(customerId))
                .andExpect(jsonPath("$.recipientName").value("Nguyen Van Test"))
                .andExpect(jsonPath("$.defaultAddress").value(true));

        Long addressId = parseJson(createAddrRes).get("id").asLong();

        // 5. Kiểm tra danh sách địa chỉ theo customerId
        getRequest("/customer-addresses/customer/{customerId}", customerId)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(addressId))
                .andExpect(jsonPath("$[0].customerId").value(customerId));

        // 6. Cập nhật địa chỉ
        var updateAddrReq = new RequestUpdateCustomerAddressDTO(
                "Nguyen Van Updated",
                "0987654321",
                "456 Nguyen Hue, Quan 1, TP.HCM",
                false
        );

        putJson("/customer-addresses/" + addressId, updateAddrReq)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(addressId))
                .andExpect(jsonPath("$.recipientName").value("Nguyen Van Updated"))
                .andExpect(jsonPath("$.addressLine").value("456 Nguyen Hue, Quan 1, TP.HCM"))
                .andExpect(jsonPath("$.defaultAddress").value(false));

        // 7. Xóa địa chỉ
        deleteRequest("/customer-addresses/{id}", addressId)
                .andExpect(status().isNoContent());

        // 8. Xác nhận địa chỉ đã bị xóa (trả về 404)
        getRequest("/customer-addresses/{id}", addressId)
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Luồng lỗi validation: Request thiếu hoặc sai định dạng trả về 400")
    void validationFailureFlow() throws Exception {
        // Email sai định dạng + mật khẩu quá ngắn
        var invalidAccountReq = new RequestCreateNewAccountDTO(
                "",
                "not-an-email",
                "123",
                "0901234567"
        );

        postJson("/customers/create", invalidAccountReq)
                .andExpect(status().isBadRequest());

        // Thiếu customerId khi tạo địa chỉ
        var invalidAddrReq = new RequestCreateCustomerAddressDTO(
                null,
                "Test",
                "0901234567",
                "123 Street",
                false
        );

        postJson("/customer-addresses", invalidAddrReq)
                .andExpect(status().isBadRequest());
    }
}
