package NexusTech;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import org.springframework.mock.web.MockMultipartFile;

import NexusTech.address.AddressMapper;
import NexusTech.address.UserAddress;
import NexusTech.address.dto.AddressResponse;
import NexusTech.auth.dto.UserResponse;
import NexusTech.order.Order;
import NexusTech.order.OrderItem;
import NexusTech.order.OrderMapper;
import NexusTech.order.dto.OrderResponse;
import NexusTech.product.Product;
import NexusTech.product.ProductMapper;
import NexusTech.product.dto.ProductResponse;
import NexusTech.product.dto.ProductUpsertRequest;
import NexusTech.storage.ImageFileValidator;
import NexusTech.storage.StorageProperties;
import NexusTech.user.User;
import NexusTech.user.UserMapper;
import NexusTech.user.dto.AdminUserSummary;
import NexusTech.voucher.Voucher;
import NexusTech.voucher.VoucherMapper;
import NexusTech.voucher.dto.VoucherResponse;

class BackendUpgradesTest {

    @Test
    void mapStructMappersShouldMapEntitiesAndDtosCorrectly() {
        ProductMapper productMapper = Mappers.getMapper(ProductMapper.class);
        Product product = new Product();
        product.setId(10L);
        ProductUpsertRequest upsert = new ProductUpsertRequest(
            "  RTX 5080 Founders  ",
            "rtx-5080",
            " NVIDIA ",
            " VGA ",
            32_000_000L,
            40_000_000L,
            "HOT",
            15,
            "/uploads/rtx5080.png",
            List.of("16GB GDDR7", "PCIe 5.0"),
            "Tặng bàn di chuột",
            "GPU flagship",
            true
        );
        productMapper.updateEntity(upsert, "rtx-5080", product);
        ProductResponse productResp = productMapper.toResponse(product);
        assertThat(productResp.name()).isEqualTo("RTX 5080 Founders");
        assertThat(productResp.category()).isEqualTo("vga");
        assertThat(productResp.discountPercent()).isEqualTo(20);
        assertThat(productResp.specs()).containsExactly("16GB GDDR7", "PCIe 5.0");

        OrderMapper orderMapper = Mappers.getMapper(OrderMapper.class);
        Order order = new Order();
        order.setId(5L);
        order.setCode("NX-20261216-1001");
        order.setCustomerName("Nguyen Van A");
        order.setTotal(32_000_000L);
        OrderItem item = new OrderItem();
        item.setProductId(10L);
        item.setProductSlug("rtx-5080");
        item.setProductName("RTX 5080 Founders");
        item.setQty(1);
        item.setPrice(32_000_000L);
        order.addItem(item);
        OrderResponse orderResp = orderMapper.toResponse(order);
        assertThat(orderResp.code()).isEqualTo("NX-20261216-1001");
        assertThat(orderResp.items()).hasSize(1);
        assertThat(orderResp.items().get(0).id()).isEqualTo("10");

        AddressMapper addressMapper = Mappers.getMapper(AddressMapper.class);
        UserAddress addr = new UserAddress();
        addr.setId(1L);
        addr.setRecipientName("Tran Thi B");
        addr.setIsDefault(true);
        AddressResponse addrResp = addressMapper.toResponse(addr);
        assertThat(addrResp.name()).isEqualTo("Tran Thi B");
        assertThat(addrResp.isDefault()).isTrue();

        VoucherMapper voucherMapper = Mappers.getMapper(VoucherMapper.class);
        Voucher voucher = new Voucher();
        voucher.setId(2L);
        voucher.setCode("NEXUS500");
        voucher.setDiscountAmount(500_000L);
        voucher.setActive(true);
        VoucherResponse voucherResp = voucherMapper.toResponse(voucher, 7L);
        assertThat(voucherResp.used()).isEqualTo(7L);

        UserMapper userMapper = Mappers.getMapper(UserMapper.class);
        User user = new User();
        user.setId(3L);
        user.setFullName("Admin Nexus");
        user.setEmail("admin@nexustech.vn");
        user.setRole("ADMIN");
        UserResponse userResp = userMapper.toUserResponse(user);
        AdminUserSummary summary = userMapper.toAdminUserSummary(user, 4, 50_000_000L);
        assertThat(userResp.name()).isEqualTo("Admin Nexus");
        assertThat(summary.orderCount()).isEqualTo(4);
        assertThat(summary.totalSpent()).isEqualTo(50_000_000L);
    }

    @Test
    void imageFileValidatorShouldDetectRealMagicBytesAndRejectSpoofedFiles() {
        ImageFileValidator validator = new ImageFileValidator(new StorageProperties());

        byte[] pngBytes = new byte[] {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
        };
        MockMultipartFile validPng = new MockMultipartFile("file", "photo.png", "image/png", pngBytes);
        ImageFileValidator.ValidatedImage validated = validator.validate(validPng);
        assertThat(validated.contentType()).isEqualTo("image/png");
        assertThat(validated.extension()).isEqualTo(".png");

        byte[] spoofedBytes = "<script>alert('xss')</script>".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile spoofedJpg = new MockMultipartFile("file", "fake.jpg", "image/jpeg", spoofedBytes);
        assertThatThrownBy(() -> validator.validate(spoofedJpg))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Định dạng tệp không hợp lệ");
    }
}
