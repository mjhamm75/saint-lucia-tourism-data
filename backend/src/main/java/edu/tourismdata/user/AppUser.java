package edu.tourismdata.user;

import edu.tourismdata.establishment.Establishment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

/**
 * A person who can log in. Business Users are linked to one Establishment;
 * Ministry Analysts are not linked to any.
 */
@Entity
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    /** BCrypt hash, never the plain password. */
    private String passwordHash;

    private String displayName;

    @Enumerated(EnumType.STRING)
    private Role role;

    @ManyToOne
    private Establishment establishment;

    protected AppUser() {
        // required by JPA
    }

    private AppUser(String username, String passwordHash, String displayName, Role role, Establishment establishment) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.role = role;
        this.establishment = establishment;
    }

    public static AppUser businessUser(String username, String passwordHash, String displayName, Establishment establishment) {
        return new AppUser(username, passwordHash, displayName, Role.BUSINESS, establishment);
    }

    public static AppUser analyst(String username, String passwordHash, String displayName) {
        return new AppUser(username, passwordHash, displayName, Role.ANALYST, null);
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Role getRole() {
        return role;
    }

    public Establishment getEstablishment() {
        return establishment;
    }
}
