import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Household implements Serializable {
    private static final long serialVersionUID = 1L;

    private final String id;
    private String name;
    private String address;
    private LocalDate date;
    private float totalPoints;
    private List<RecyclingEvent> recyclingEvents = new ArrayList<>();

    public Household(String id, String name, String address, LocalDate date) {
        if (id == null || name == null || address == null || date == null ||
                id.isEmpty() || name.isEmpty() || address.isEmpty()) {
            throw new IllegalArgumentException();
        }
        this.id = id;
        this.name = name;
        this.address = address;
        this.date = date;
    }

    @Override
    public String toString() {
        return "Household{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", address='" + address + '\'' +
                ", date=" + date +
                '}';
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getAddress() {
        return address;
    }

    public LocalDate getDate() {
        return date;
    }

    public float getTotalPoints() {
        return totalPoints;
    }

    public List<RecyclingEvent> getEvents() {
        return recyclingEvents;
    }

    public float getTotalWeight() {
        float total = 0;
        for (RecyclingEvent e : recyclingEvents) {
            total += e.getWeight();
        }
        return total;
    }

    public void addRecyclingEvent(RecyclingEvent event) {
        totalPoints += event.getEcoPoints();
        recyclingEvents.add(event);
        System.out.println("Recycling Event added");
    }
}