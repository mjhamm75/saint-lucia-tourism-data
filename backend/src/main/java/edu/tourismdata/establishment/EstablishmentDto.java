package edu.tourismdata.establishment;

/** An Establishment as sent to the frontend, with readable labels for the enums. */
public record EstablishmentDto(
        Long id,
        String name,
        String category,
        String categoryLabel,
        String district,
        String districtLabel,
        int rooms) {

    public static EstablishmentDto from(Establishment e) {
        return new EstablishmentDto(e.getId(), e.getName(),
                e.getCategory().name(), e.getCategory().getLabel(),
                e.getDistrict().name(), e.getDistrict().getLabel(),
                e.getRooms());
    }
}
