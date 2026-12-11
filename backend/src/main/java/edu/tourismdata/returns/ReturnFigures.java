package edu.tourismdata.returns;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.EnumMap;
import java.util.Map;

/**
 * The numbers in one Return. Any field may be {@code null} while the Return is a Draft;
 * {@link ReturnRules} checks they are all present before it can be submitted.
 * Money is in East Caribbean dollars (XCD).
 */
public record ReturnFigures(
        Integer roomsAvailable,
        Integer roomNightsSold,
        Integer guestArrivals,
        Integer guestNights,
        Map<SourceMarket, Integer> arrivalsBySourceMarket,
        BigDecimal roomRevenue,
        BigDecimal totalRevenue,
        Integer staffNationals,
        Integer staffNonNationals) {

    public ReturnFigures {
        // Copy the map so a ReturnFigures can never be changed after it is created.
        arrivalsBySourceMarket = arrivalsBySourceMarket == null
                ? Map.of()
                : Map.copyOf(new EnumMap<>(withoutNullValues(arrivalsBySourceMarket)));
    }

    private static Map<SourceMarket, Integer> withoutNullValues(Map<SourceMarket, Integer> map) {
        Map<SourceMarket, Integer> copy = new EnumMap<>(SourceMarket.class);
        map.forEach((market, count) -> {
            if (market != null && count != null) {
                copy.put(market, count);
            }
        });
        return copy;
    }

    /** Figures with nothing filled in yet, apart from the rooms available. */
    public static ReturnFigures empty(int roomsAvailable) {
        return new ReturnFigures(roomsAvailable, null, null, null, Map.of(), null, null, null, null);
    }

    /** Rooms that could have been sold in the month: rooms available × days in the month. */
    public int roomNightsAvailable(YearMonth period) {
        return roomsAvailable * period.lengthOfMonth();
    }

    /** Share of available room nights that were sold, from 0 to 1. */
    public double occupancyRate(YearMonth period) {
        int available = roomNightsAvailable(period);
        return available == 0 ? 0 : (double) roomNightsSold / available;
    }

    /** Average Daily Rate: average room revenue per room night sold. Zero if nothing was sold. */
    public BigDecimal averageDailyRate() {
        if (roomNightsSold == 0) {
            return BigDecimal.ZERO;
        }
        return roomRevenue.divide(BigDecimal.valueOf(roomNightsSold), 2, RoundingMode.HALF_UP);
    }

    public int totalStaff() {
        return staffNationals + staffNonNationals;
    }

    public int sumOfSourceMarkets() {
        return arrivalsBySourceMarket.values().stream().mapToInt(Integer::intValue).sum();
    }
}
