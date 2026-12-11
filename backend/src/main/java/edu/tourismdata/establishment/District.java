package edu.tourismdata.establishment;

/** The ten quarters of Saint Lucia. */
public enum District {
    ANSE_LA_RAYE("Anse la Raye"),
    CANARIES("Canaries"),
    CASTRIES("Castries"),
    CHOISEUL("Choiseul"),
    DENNERY("Dennery"),
    GROS_ISLET("Gros Islet"),
    LABORIE("Laborie"),
    MICOUD("Micoud"),
    SOUFRIERE("Soufrière"),
    VIEUX_FORT("Vieux Fort");

    private final String label;

    District(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
