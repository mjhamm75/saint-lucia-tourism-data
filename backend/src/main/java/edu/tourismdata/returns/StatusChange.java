package edu.tourismdata.returns;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import java.time.Instant;

/** One entry in a Return's history: who moved it to which status, when, and why. */
@Entity
public class StatusChange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Return taxReturn;

    @Enumerated(EnumType.STRING)
    private ReturnStatus fromStatus;

    @Enumerated(EnumType.STRING)
    private ReturnStatus toStatus;

    private String changedBy;

    private Instant changedAt;

    private String reason;

    protected StatusChange() {
        // required by JPA
    }

    StatusChange(Return taxReturn, ReturnStatus fromStatus, ReturnStatus toStatus,
                 String changedBy, Instant changedAt, String reason) {
        this.taxReturn = taxReturn;
        this.fromStatus = fromStatus;
        this.toStatus = toStatus;
        this.changedBy = changedBy;
        this.changedAt = changedAt;
        this.reason = reason;
    }

    public ReturnStatus getFromStatus() {
        return fromStatus;
    }

    public ReturnStatus getToStatus() {
        return toStatus;
    }

    public String getChangedBy() {
        return changedBy;
    }

    public Instant getChangedAt() {
        return changedAt;
    }

    public String getReason() {
        return reason;
    }
}
