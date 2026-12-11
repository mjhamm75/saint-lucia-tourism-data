package edu.tourismdata.returns;

/** Where a guest comes from. Every Guest Arrival is counted under exactly one Source Market. */
public enum SourceMarket {
    USA("USA"),
    UK("UK"),
    CANADA("Canada"),
    CARIBBEAN("Caribbean"),
    OTHER_EUROPE("Other Europe"),
    REST_OF_WORLD("Rest of World");

    private final String label;

    SourceMarket(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
