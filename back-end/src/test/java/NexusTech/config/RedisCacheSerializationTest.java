package NexusTech.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.data.redis.serializer.RedisSerializer;

import NexusTech.product.Product;
import NexusTech.product.dto.ProductResponse;
import NexusTech.voucher.Voucher;
import NexusTech.voucher.dto.VoucherResponse;

class RedisCacheSerializationTest {

    private final RedisSerializer<Object> serializer = RedisSerializer.json();

    @Test
    void shouldSerializeAndDeserializeProductResponseRecord() {
        Product product = new Product();
        product.setId(1L);
        product.setSlug("rtx-5090-rog");
        product.setName("ASUS ROG Astral RTX 5090");
        product.setBrand("ASUS");
        product.setCategory("vga");
        product.setPrice(79_990_000L);
        product.setOriginalPrice(84_990_000L);
        product.setSpecsText("32GB GDDR7 | PCIe 5.0 | 4 Fan");
        product.setFeatured(true);

        ProductResponse original = ProductResponse.from(product);
        byte[] bytes = serializer.serialize(original);
        Object restored = serializer.deserialize(bytes);

        assertThat(restored).isInstanceOf(ProductResponse.class);
        assertThat(restored).isEqualTo(original);
    }

    @Test
    @SuppressWarnings("unchecked")
    void shouldSerializeAndDeserializeProductAndVoucherLists() {
        Product product = new Product();
        product.setId(2L);
        product.setSlug("ryzen-9-9950x3d");
        product.setName("AMD Ryzen 9 9950X3D");
        product.setBrand("AMD");
        product.setCategory("cpu");
        product.setPrice(19_990_000L);
        product.setSpecsText("16 Cores | 32 Threads");

        List<ProductResponse> products = new ArrayList<>(List.of(ProductResponse.from(product)));
        Object restoredProducts = serializer.deserialize(serializer.serialize(products));
        assertThat((List<ProductResponse>) restoredProducts).containsExactlyElementsOf(products);

        Voucher voucher = new Voucher();
        voucher.setId(1L);
        voucher.setCode("NEXUS500");
        voucher.setDiscountAmount(500_000L);
        voucher.setConditionText("Đơn từ 5 triệu");
        voucher.setActive(true);

        List<VoucherResponse> vouchers = new ArrayList<>(List.of(VoucherResponse.from(voucher, 3L)));
        Object restoredVouchers = serializer.deserialize(serializer.serialize(vouchers));
        assertThat((List<VoucherResponse>) restoredVouchers).containsExactlyElementsOf(vouchers);
    }
}
