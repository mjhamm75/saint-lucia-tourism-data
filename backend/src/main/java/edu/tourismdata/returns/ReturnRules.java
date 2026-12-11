package edu.tourismdata.returns;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The data-quality checks for a Return.
 *
 * <ul>
 *   <li><b>Hard rules</b> ({@link #violations}) block submission: the numbers cannot all be true.</li>
 *   <li><b>Flags</b> ({@link #flags}) let the Return through but warn the Ministry Analyst that a
 *       number looks unusual and is worth a second look.</li>
 * </ul>
 */
public final class ReturnRules {

    /** Occupancy moving more than this many percentage points in a month raises a Flag. */
    static final double OCCUPANCY_JUMP_POINTS = 30;

    /** Average Daily Rate moving by more than this share in a month raises a Flag. */
    static final double RATE_JUMP_SHARE = 0.5;

    private ReturnRules() {
    }

    public static List<RuleViolation> violations(ReturnFigures f, YearMonth period) {
        List<RuleViolation> problems = new ArrayList<>();

        // 1. Every figure must be filled in and must not be negative.
        Map<String, Number> required = new LinkedHashMap<>();
        required.put("roomsAvailable", f.roomsAvailable());
        required.put("roomNightsSold", f.roomNightsSold());
        required.put("guestArrivals", f.guestArrivals());
        required.put("guestNights", f.guestNights());
        required.put("roomRevenue", f.roomRevenue());
        required.put("totalRevenue", f.totalRevenue());
        required.put("staffNationals", f.staffNationals());
        required.put("staffNonNationals", f.staffNonNationals());
        for (SourceMarket market : SourceMarket.values()) {
            required.put("arrivals." + market.name(), f.arrivalsBySourceMarket().get(market));
        }
        required.forEach((field, value) -> {
            if (value == null) {
                problems.add(new RuleViolation(field, "This figure is required."));
            } else if (new BigDecimal(value.toString()).signum() < 0) {
                problems.add(new RuleViolation(field, "This figure cannot be negative."));
            }
        });
        if (!problems.isEmpty()) {
            // The remaining rules compare figures, so they need every figure present and valid.
            return problems;
        }

        // 2. An open Establishment has at least one room.
        if (f.roomsAvailable() < 1) {
            problems.add(new RuleViolation("roomsAvailable", "Rooms available must be at least 1."));
        }

        // 3. You cannot sell more room nights than you have rooms × days in the month.
        int capacity = f.roomNightsAvailable(period);
        if (f.roomNightsSold() > capacity) {
            problems.add(new RuleViolation("roomNightsSold",
                    "Room nights sold (" + f.roomNightsSold() + ") cannot be more than rooms available × "
                            + period.lengthOfMonth() + " days (" + capacity + ")."));
        }

        // 4. The Source Market split must add up to the total Guest Arrivals.
        if (f.sumOfSourceMarkets() != f.guestArrivals()) {
            problems.add(new RuleViolation("guestArrivals",
                    "Guest arrivals by source market add up to " + f.sumOfSourceMarkets()
                            + ", but total guest arrivals is " + f.guestArrivals() + "."));
        }

        // 5. Room revenue is part of total revenue, so it cannot be bigger.
        if (f.roomRevenue().compareTo(f.totalRevenue()) > 0) {
            problems.add(new RuleViolation("roomRevenue", "Room revenue cannot be more than total revenue."));
        }

        return problems;
    }

    /**
     * Warnings for the Analyst. Only call this on figures with no {@link #violations}.
     *
     * @param previous the Establishment's most recent Accepted Return before this one, or {@code null}
     */
    public static List<String> flags(ReturnFigures f, YearMonth period, ReturnFigures previous, YearMonth previousPeriod) {
        List<String> flags = new ArrayList<>();

        if (f.guestNights() < f.guestArrivals()) {
            flags.add("Guest nights (" + f.guestNights() + ") are lower than guest arrivals ("
                    + f.guestArrivals() + "), so some guests stayed no nights.");
        }

        if (previous != null) {
            double nowPoints = f.occupancyRate(period) * 100;
            double beforePoints = previous.occupancyRate(previousPeriod) * 100;
            if (Math.abs(nowPoints - beforePoints) > OCCUPANCY_JUMP_POINTS) {
                flags.add(String.format("Occupancy moved from %.0f%% to %.0f%% since the last accepted return.",
                        beforePoints, nowPoints));
            }

            BigDecimal rateNow = f.averageDailyRate();
            BigDecimal rateBefore = previous.averageDailyRate();
            if (rateBefore.signum() > 0) {
                double change = rateNow.subtract(rateBefore).abs().doubleValue() / rateBefore.doubleValue();
                if (change > RATE_JUMP_SHARE) {
                    flags.add("Average daily rate moved from XCD " + rateBefore + " to XCD " + rateNow
                            + " since the last accepted return.");
                }
            }
        }
        return flags;
    }
}
