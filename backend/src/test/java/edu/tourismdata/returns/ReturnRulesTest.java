package edu.tourismdata.returns;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ReturnRulesTest {

    /** November has 30 days, so a 20-room establishment has 600 room nights available. */
    private static final YearMonth NOVEMBER = YearMonth.of(2026, 11);
    private static final YearMonth OCTOBER = YearMonth.of(2026, 10);

    @Test
    void validFiguresHaveNoViolations() {
        assertThat(ReturnRules.violations(TestFigures.valid(), NOVEMBER)).isEmpty();
    }

    @Test
    void everyFigureIsRequired() {
        ReturnFigures empty = ReturnFigures.empty(20);

        List<String> fields = fieldsOf(ReturnRules.violations(empty, NOVEMBER));

        assertThat(fields).contains("roomNightsSold", "guestArrivals", "roomRevenue", "arrivals.USA");
        assertThat(fields).doesNotContain("roomsAvailable");
    }

    @Test
    void negativeFiguresAreRejected() {
        ReturnFigures f = TestFigures.valid();
        ReturnFigures negative = new ReturnFigures(f.roomsAvailable(), f.roomNightsSold(), f.guestArrivals(),
                f.guestNights(), f.arrivalsBySourceMarket(), f.roomRevenue(), f.totalRevenue(), -1, f.staffNonNationals());

        assertThat(fieldsOf(ReturnRules.violations(negative, NOVEMBER))).containsExactly("staffNationals");
    }

    @Test
    void cannotSellMoreRoomNightsThanRoomsTimesDays() {
        assertThat(ReturnRules.violations(TestFigures.withRoomNightsAndRevenue(600, "300000"), NOVEMBER)).isEmpty();

        List<RuleViolation> violations = ReturnRules.violations(TestFigures.withRoomNightsAndRevenue(601, "300000"), NOVEMBER);

        assertThat(fieldsOf(violations)).containsExactly("roomNightsSold");
        assertThat(violations.get(0).message()).contains("600");
    }

    @Test
    void sourceMarketsMustAddUpToGuestArrivals() {
        ReturnFigures f = TestFigures.valid();
        ReturnFigures wrongSplit = new ReturnFigures(f.roomsAvailable(), f.roomNightsSold(), f.guestArrivals(),
                f.guestNights(), TestFigures.markets(40, 25, 15, 10, 5, 4), f.roomRevenue(), f.totalRevenue(),
                f.staffNationals(), f.staffNonNationals());

        List<RuleViolation> violations = ReturnRules.violations(wrongSplit, NOVEMBER);

        assertThat(fieldsOf(violations)).containsExactly("guestArrivals");
        assertThat(violations.get(0).message()).contains("99").contains("100");
    }

    @Test
    void roomRevenueCannotBeMoreThanTotalRevenue() {
        ReturnFigures f = TestFigures.valid();
        ReturnFigures backwards = new ReturnFigures(f.roomsAvailable(), f.roomNightsSold(), f.guestArrivals(),
                f.guestNights(), f.arrivalsBySourceMarket(), new BigDecimal("10"), new BigDecimal("9"),
                f.staffNationals(), f.staffNonNationals());

        assertThat(fieldsOf(ReturnRules.violations(backwards, NOVEMBER))).containsExactly("roomRevenue");
    }

    @Test
    void noFlagsForASteadyMonth() {
        ReturnFigures october = TestFigures.withRoomNightsAndRevenue(310, "155000");

        assertThat(ReturnRules.flags(TestFigures.valid(), NOVEMBER, october, OCTOBER)).isEmpty();
    }

    @Test
    void noComparisonFlagsWithoutAPreviousReturn() {
        assertThat(ReturnRules.flags(TestFigures.valid(), NOVEMBER, null, null)).isEmpty();
    }

    @Test
    void flagsABigJumpInOccupancy() {
        // October: 120 of 620 room nights (19%). November: 300 of 600 (50%).
        ReturnFigures quietOctober = TestFigures.withRoomNightsAndRevenue(120, "60000");

        List<String> flags = ReturnRules.flags(TestFigures.valid(), NOVEMBER, quietOctober, OCTOBER);

        assertThat(flags).singleElement().asString().contains("Occupancy").contains("19%").contains("50%");
    }

    @Test
    void flagsABigJumpInAverageDailyRate() {
        // October rate 200, November rate 500.
        ReturnFigures cheapOctober = TestFigures.withRoomNightsAndRevenue(300, "60000");

        List<String> flags = ReturnRules.flags(TestFigures.valid(), NOVEMBER, cheapOctober, OCTOBER);

        assertThat(flags).singleElement().asString().contains("Average daily rate");
    }

    @Test
    void flagsFewerGuestNightsThanArrivals() {
        ReturnFigures f = TestFigures.valid();
        ReturnFigures dayGuests = new ReturnFigures(f.roomsAvailable(), f.roomNightsSold(), f.guestArrivals(), 90,
                f.arrivalsBySourceMarket(), f.roomRevenue(), f.totalRevenue(), f.staffNationals(), f.staffNonNationals());

        assertThat(ReturnRules.flags(dayGuests, NOVEMBER, null, null)).singleElement().asString().contains("Guest nights");
    }

    @Test
    void figuresIgnoreMissingSourceMarkets() {
        ReturnFigures f = new ReturnFigures(1, 1, 1, 1, Map.of(SourceMarket.USA, 1), BigDecimal.ONE, BigDecimal.ONE, 1, 0);

        assertThat(fieldsOf(ReturnRules.violations(f, NOVEMBER))).contains("arrivals.UK").doesNotContain("arrivals.USA");
    }

    private static List<String> fieldsOf(List<RuleViolation> violations) {
        return violations.stream().map(RuleViolation::field).toList();
    }
}
