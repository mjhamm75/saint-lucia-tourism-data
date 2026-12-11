package edu.tourismdata.returns;

/**
 * Where a Return is in its review lifecycle.
 *
 * <pre>
 *   DRAFT ──submit──▶ SUBMITTED ──accept──▶ ACCEPTED
 *     ▲                  │                     │
 *     │               send back             reopen
 *     │                  ▼                     │
 *     └──(edit)──── RETURNED ◀─────────────────┘
 *                     │
 *                     └──submit──▶ SUBMITTED
 * </pre>
 */
public enum ReturnStatus {
    DRAFT,
    SUBMITTED,
    ACCEPTED,
    RETURNED;

    /** A Business User may change the figures only while the Return is with them. */
    public boolean isEditableByBusiness() {
        return this == DRAFT || this == RETURNED;
    }
}
