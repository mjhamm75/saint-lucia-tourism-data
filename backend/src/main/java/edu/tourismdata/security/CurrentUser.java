package edu.tourismdata.security;

import edu.tourismdata.user.AppUser;
import edu.tourismdata.user.Role;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * The logged-in user, as stored in the session. Controllers receive it with
 * {@code @AuthenticationPrincipal}, so a Business User's Establishment always comes from
 * the session and never from the request. That is what stops one business reading another's data.
 */
public record CurrentUser(
        Long id,
        String username,
        String passwordHash,
        String displayName,
        Role role,
        Long establishmentId) implements UserDetails {

    public static CurrentUser from(AppUser user) {
        Long establishmentId = user.getEstablishment() == null ? null : user.getEstablishment().getId();
        return new CurrentUser(user.getId(), user.getUsername(), user.getPasswordHash(),
                user.getDisplayName(), user.getRole(), establishmentId);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return username;
    }
}
