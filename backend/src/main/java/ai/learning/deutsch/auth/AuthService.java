package ai.learning.deutsch.auth;

import ai.learning.deutsch.auth.dto.AuthDtos.*;
import ai.learning.deutsch.security.JwtService;
import ai.learning.deutsch.user.User;
import ai.learning.deutsch.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public AuthResponse register(RegisterRequest req) {
        if (users.existsByEmail(req.email()))
            throw new ResponseStatusException(BAD_REQUEST, "Email already registered");
        if (users.existsByUsername(req.username()))
            throw new ResponseStatusException(BAD_REQUEST, "Username already taken");

        User u = User.builder()
                .email(req.email())
                .username(req.username())
                .passwordHash(encoder.encode(req.password()))
                .level(req.level() == null ? "A1" : req.level())
                .xp(0)
                .streak(0)
                .build();
        users.save(u);
        return buildAuth(u);
    }

    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmail(req.email())
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid credentials"));
        if (!encoder.matches(req.password(), u.getPasswordHash()))
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid credentials");
        return buildAuth(u);
    }

    private AuthResponse buildAuth(User u) {
        String token = jwt.generate(u.getEmail(), Map.of(
                "uid", u.getId().toString(),
                "level", u.getLevel()
        ));
        return new AuthResponse(token, toDto(u));
    }

    private UserDto toDto(User u) {
        return new UserDto(
                u.getId().toString(),
                u.getEmail(),
                u.getUsername(),
                u.getLevel(),
                u.getXp(),
                u.getStreak()
        );
    }
}
