package edu.tourismdata.returns;

import edu.tourismdata.establishment.Establishment;
import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.MapKeyEnumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * One Establishment's data for one Reporting Period (a calendar month).
 *
 * <p>All status changes go through the methods on this class, so the lifecycle rules
 * (see {@link ReturnStatus}) live in exactly one place and every change is recorded
 * in the Return's history.
 */
@Entity
@Table(name = "returns", uniqueConstraints = @UniqueConstraint(columnNames = {"establishment_id", "period"}))
public class Return {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Establishment establishment;

    @Column(nullable = false, length = 7)
    private YearMonth period;

    @Enumerated(EnumType.STRING)
    private ReturnStatus status = ReturnStatus.DRAFT;

    // ---- The figures (see ReturnFigures for what each one means) ----
    private Integer roomsAvailable;
    private Integer roomNightsSold;
    private Integer guestArrivals;
    private Integer guestNights;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "return_arrivals")
    @MapKeyEnumerated(EnumType.STRING)
    @MapKeyColumn(name = "source_market")
    @Column(name = "arrivals")
    private Map<SourceMarket, Integer> arrivalsBySourceMarket = new EnumMap<>(SourceMarket.class);

    @Column(precision = 14, scale = 2)
    private BigDecimal roomRevenue;

    @Column(precision = 14, scale = 2)
    private BigDecimal totalRevenue;

    private Integer staffNationals;
    private Integer staffNonNationals;

    // ---- Review ----

    /** Warnings found when the Return was last submitted. */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "return_flags")
    @OrderColumn
    @Column(name = "message", length = 500)
    private List<String> flags = new ArrayList<>();

    private Instant submittedAt;

    @OneToMany(mappedBy = "taxReturn", cascade = CascadeType.ALL)
    @OrderBy("changedAt ASC, id ASC")
    private List<StatusChange> history = new ArrayList<>();

    protected Return() {
        // required by JPA
    }

    /** Starts a new Draft Return for an Establishment and month. */
    public Return(Establishment establishment, YearMonth period) {
        this.establishment = establishment;
        this.period = period;
        this.roomsAvailable = establishment.getRooms();
    }

    // ---- Actions by the Business User ----

    /** Replaces the figures. Only allowed while the Return is a Draft or has been Returned. */
    public void updateFigures(ReturnFigures figures) {
        if (!status.isEditableByBusiness()) {
            throw new InvalidStatusException("A " + status + " return cannot be changed.");
        }
        this.roomsAvailable = figures.roomsAvailable();
        this.roomNightsSold = figures.roomNightsSold();
        this.guestArrivals = figures.guestArrivals();
        this.guestNights = figures.guestNights();
        this.arrivalsBySourceMarket.clear();
        this.arrivalsBySourceMarket.putAll(figures.arrivalsBySourceMarket());
        this.roomRevenue = figures.roomRevenue();
        this.totalRevenue = figures.totalRevenue();
        this.staffNationals = figures.staffNationals();
        this.staffNonNationals = figures.staffNonNationals();
    }

    /**
     * Sends the Return to the Ministry. The caller must already have checked
     * {@link ReturnRules#violations} and worked out the {@code flags}.
     */
    public void submit(String byUser, Instant now, List<String> newFlags) {
        if (!status.isEditableByBusiness()) {
            throw new InvalidStatusException("Only a draft or returned return can be submitted.");
        }
        this.flags.clear();
        this.flags.addAll(newFlags);
        this.submittedAt = now;
        changeStatus(ReturnStatus.SUBMITTED, byUser, now, null);
    }

    // ---- Actions by the Ministry Analyst ----

    /** Confirms the Return. From now on it counts in statistics and Benchmarks. */
    public void accept(String byUser, Instant now) {
        requireStatus(ReturnStatus.SUBMITTED, "accepted");
        changeStatus(ReturnStatus.ACCEPTED, byUser, now, null);
    }

    /** Sends a Submitted Return back to the business for correction. */
    public void sendBack(String byUser, Instant now, String reason) {
        requireStatus(ReturnStatus.SUBMITTED, "sent back");
        changeStatus(ReturnStatus.RETURNED, byUser, now, requireReason(reason));
    }

    /** Takes an Accepted Return out of the statistics and sends it back for correction. */
    public void reopen(String byUser, Instant now, String reason) {
        requireStatus(ReturnStatus.ACCEPTED, "reopened");
        changeStatus(ReturnStatus.RETURNED, byUser, now, requireReason(reason));
    }

    private void requireStatus(ReturnStatus expected, String action) {
        if (status != expected) {
            throw new InvalidStatusException(
                    "Only a " + expected + " return can be " + action + "; this one is " + status + ".");
        }
    }

    private static String requireReason(String reason) {
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("A reason is required.");
        }
        return reason.trim();
    }

    private void changeStatus(ReturnStatus newStatus, String byUser, Instant now, String reason) {
        history.add(new StatusChange(this, status, newStatus, byUser, now, reason));
        this.status = newStatus;
    }

    // ---- Reading ----

    public ReturnFigures figures() {
        return new ReturnFigures(roomsAvailable, roomNightsSold, guestArrivals, guestNights,
                arrivalsBySourceMarket, roomRevenue, totalRevenue, staffNationals, staffNonNationals);
    }

    public Long getId() {
        return id;
    }

    public Establishment getEstablishment() {
        return establishment;
    }

    public YearMonth getPeriod() {
        return period;
    }

    public ReturnStatus getStatus() {
        return status;
    }

    public List<String> getFlags() {
        return List.copyOf(flags);
    }

    public boolean isFlagged() {
        return !flags.isEmpty();
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }

    public List<StatusChange> getHistory() {
        return List.copyOf(history);
    }
}
