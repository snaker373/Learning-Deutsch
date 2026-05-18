package ai.learning.deutsch.user;

import ai.learning.deutsch.auth.dto.AuthDtos.UserDto;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@RestController
@RequestMapping("/api/me")
public class UserController {

    private final UserRepository users;

    public UserController(UserRepository users) {
        this.users = users;
    }

    @GetMapping
    public UserDto me(@AuthenticationPrincipal UserDetails principal) {
        User u = users.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        return toDto(u);
    }

    @PostMapping("/xp")
    public UserDto addXp(@AuthenticationPrincipal UserDetails principal,
                         @RequestBody Map<String, Integer> body) {
        User u = users.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        int delta = body.getOrDefault("amount", 0);
        u.setXp(u.getXp() + delta);
        users.save(u);
        return toDto(u);
    }

    @PutMapping("/level")
    public UserDto updateLevel(@AuthenticationPrincipal UserDetails principal,
                               @RequestBody Map<String, String> body) {
        User u = users.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        String level = body.get("level");
        if (level != null && level.matches("A1|A2|B1|B2|C1|C2")) {
            u.setLevel(level);
            users.save(u);
        }
        return toDto(u);
    }

    private UserDto toDto(User u) {
        return new UserDto(
                u.getId().toString(), u.getEmail(), u.getUsername(),
                u.getLevel(), u.getXp(), u.getStreak()
        );
    }
}
