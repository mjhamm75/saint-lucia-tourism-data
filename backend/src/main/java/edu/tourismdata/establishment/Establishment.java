package edu.tourismdata.establishment;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** One physical accommodation property. Returns are filed per Establishment. */
@Entity
public class Establishment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Enumerated(EnumType.STRING)
    private Category category;

    @Enumerated(EnumType.STRING)
    private District district;

    /** Number of rooms (or units) the Establishment can let. */
    private int rooms;

    protected Establishment() {
        // required by JPA
    }

    public Establishment(String name, Category category, District district, int rooms) {
        this.name = name;
        this.category = category;
        this.district = district;
        this.rooms = rooms;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Category getCategory() {
        return category;
    }

    public District getDistrict() {
        return district;
    }

    public int getRooms() {
        return rooms;
    }
}
