package edu.tourismdata.establishment;

/** The kind of accommodation an Establishment is. */
public enum Category {
    HOTEL("Hotel"),
    RESORT("Resort"),
    GUESTHOUSE("Guesthouse"),
    VILLA_APARTMENT("Villa/Apartment");

    private final String label;

    Category(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
