package NexusTech.user;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import NexusTech.auth.dto.UserResponse;
import NexusTech.user.dto.AdminUserSummary;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "name", source = "fullName")
    UserResponse toUserResponse(User user);

    @Mapping(target = "name", source = "user.fullName")
    @Mapping(target = "orderCount", source = "orderCount")
    @Mapping(target = "totalSpent", source = "totalSpent")
    AdminUserSummary toAdminUserSummary(User user, int orderCount, long totalSpent);
}
