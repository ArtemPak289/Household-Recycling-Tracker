import java.io.Serializable;
import java.time.LocalDate;

public class RecyclingEvent implements Serializable {
    private String material;
    private float weight;
    private LocalDate dateOfRecycling;
    private final float ecoPoints;

    public RecyclingEvent(String material, float weight, LocalDate dateOfRecycling) {
        if(material.isEmpty() || weight <= 0 || dateOfRecycling == null) {
            throw new IllegalArgumentException();
        }
        this.material = material;
        this.weight = weight;
        this.dateOfRecycling = dateOfRecycling;
        this.ecoPoints = 10 * this.weight;
    }

    @Override
    public String toString() {
        return "RecyclingEvent{" +
                "material='" + material + '\'' +
                ", weight=" + weight +
                ", dateOfReCycling=" + dateOfRecycling +
                ", ecoPoints=" + ecoPoints +
                '}';
    }


    public String getMaterial() {
        return material;
    }

    public float getWeight() {
        return weight;
    }

    public LocalDate getDateOfReCycling() {
        return dateOfRecycling;
    }

    public float getEcoPoints() {
        return ecoPoints;
    }

}


