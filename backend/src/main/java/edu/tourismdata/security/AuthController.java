package edu.tourismdata.security;

import edu.tourismdata.establishment.EstablishmentDto;
import edu.tourismdata.establishment.EstablishmentRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AuthController {

    private final EstablishmentRepository establishments;

    public AuthController(EstablishmentRepository establishments) {
        this.establishments = establishments;
    }

    /** Asking for the token makes Spring set the XSRF-TOKEN cookie, which the login form needs. */
    @GetMapping("/api/auth/csrf")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @GetMapping("/api/me")
    public Me me(@AuthenticationPrincipal CurrentUser user) {
        EstablishmentDto establishment = user.establishmentId() == null ? null
                : establishments.findById(user.establishmentId()).map(EstablishmentDto::from).orElse(null);
        return new Me(user.username(), user.displayName(), user.role().name(), establishment);
    }

    public record Me(String username, String displayName, String role, EstablishmentDto establishment) {
    }
}
