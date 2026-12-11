package edu.tourismdata.returns;

import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.Map;

/** A valid set of figures for a 20-room establishment in a 30-day month, to tweak in tests. */
final class TestFigures {

    private TestFigures() {
    }

    static ReturnFigures valid() {
        return withRoomNightsAndRevenue(300, "150000.00");
    }

    /** Valid figures with a chosen number of room nights sold and room revenue. */
    static ReturnFigures withRoomNightsAndRevenue(int roomNightsSold, String roomRevenue) {
        return new ReturnFigures(20, roomNightsSold, 100, 350, markets(40, 25, 15, 10, 5, 5),
                new BigDecimal(roomRevenue), new BigDecimal(roomRevenue).add(new BigDecimal("50000.00")), 18, 2);
    }

    static Map<SourceMarket, Integer> markets(int usa, int uk, int canada, int caribbean, int europe, int rest) {
        Map<SourceMarket, Integer> m = new EnumMap<>(SourceMarket.class);
        m.put(SourceMarket.USA, usa);
        m.put(SourceMarket.UK, uk);
        m.put(SourceMarket.CANADA, canada);
        m.put(SourceMarket.CARIBBEAN, caribbean);
        m.put(SourceMarket.OTHER_EUROPE, europe);
        m.put(SourceMarket.REST_OF_WORLD, rest);
        return m;
    }
}
