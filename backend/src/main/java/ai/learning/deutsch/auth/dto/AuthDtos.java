package ai.learning.deutsch.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @Email @NotBlank String email,
            @NotBlank @Size(min = 2, max = 30) String username,
            @NotBlank @Size(min = 6, max = 100) String password,
            @Pattern(regexp = "A1|A2|B1|B2|C1|C2") String level
    ) {}

    public record UserDto(
            String id,
            String email,
            String username,
            String level,
            int xp,
            int streak
    ) {}

    public record AuthResponse(String token, UserDto user) {}
}
