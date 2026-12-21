import java.io.*;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    static Scanner scanner = new Scanner(System.in);
    private static Map<String, Household> households = new HashMap<>();
    public static void main(String[] args) {
        households = loadData();
        boolean running = true;
        while (running) {
            System.out.println("\n=== EcoPoints Recycling Tracker ===");
            System.out.println("1. Register household");
            System.out.println("2. Log recycling event");
            System.out.println("3. Display all households");
            System.out.println("4. Display household recycling history");
            System.out.println("5. Generate reports");
            System.out.println("6. Save and exit");
            System.out.print("Choose an option: ");

            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "1":
                    int status = registerHousehold();
                    if(status != 0) {
                        System.out.println("error");
                    }
                    break;
                case "2":
                    int recyclingStatus = logRecyclingEvent();
                    if(recyclingStatus != 0) {
                        System.out.println("error");
                    }
                    break;
                case "3":
                    if(households.isEmpty()) {
                        System.out.println("empty list");
                    } else {
                        for(Map.Entry<String, Household> entry : households.entrySet()) {
                            System.out.println(entry.getKey() + " " + entry.getValue());
                        }
                    }
                    break;
                case "4":
                    System.out.print("Display info about household, enter ID: ");
                    String id = scanner.nextLine().trim();
                    if (!households.containsKey(id)) {
                        System.out.println("No such household exists.");
                    } else {
                        Household h = households.get(id);
                        System.out.println(h);

                        if (h.getEvents().isEmpty()) {
                            System.out.println("No recycling events recorded for this household.");
                        } else {
                            System.out.println("Recycling events:");
                            for (RecyclingEvent event : h.getEvents()) {
                                System.out.println("  - " + event);
                            }
                        }

                        System.out.println("Total weight recycled: " + h.getTotalWeight() + " kg");
                        System.out.println("Total eco points: " + h.getTotalPoints());
                    }
                    break;
                case "5":
                    if(households.isEmpty()) {
                        System.out.println("empty list");
                    } else {
                        Household top = null;
                        double communityWeight = 0;

                        for (Household h : households.values()) {
                            communityWeight += h.getTotalWeight();
                            if (top == null || h.getTotalPoints() > top.getTotalPoints()) {
                                top = h;
                            }
                        }
                        System.out.println("Total community weight recycled: " + communityWeight + " kg");
                        System.out.println("Household with the highest total points: " + top);
                    }
                    break;
                case "6":
                    saveData(households);
                    running = false;
                    break;
                default:
                    System.out.println("Invalid choice");

            }
        }
        scanner.close();
    }
    private static int registerHousehold() {
        System.out.println("Please enter the ID of the household you would like to register: ");
        String id = scanner.nextLine().trim();
        if(id.isEmpty()) {
            System.out.println("invalid ID");
            return 1;
        }
        if(households.containsKey(id)) {
            System.out.println("Household already exists!");
            return 2;
        }
        System.out.println("Please enter the name of the household you would like to register: ");
        String name = scanner.nextLine().trim();
        System.out.println("Please enter the address of the household you would like to register: ");
        String address = scanner.nextLine().trim();
        LocalDate date = LocalDate.now();
        Household household = new Household(id, name, address, date);
        households.put(id, household);
        System.out.println("Household registered successfully.");
        return 0;
    }
    private static int logRecyclingEvent() {
        System.out.println("Please enter the ID of the houshold: ");
        String id = scanner.nextLine().trim();
        if(id.isEmpty()) {
            System.out.println("invalid ID");
            return 1;
        }
        if(!households.containsKey(id)) {
            System.out.println("Household not found!");
            return 2;
        }
        System.out.println("Please enter the Material type (such as plastic, glass, metal, and paper): ");
        String materialType = scanner.nextLine().trim();
        if(materialType.isEmpty()) {
            System.out.println("invalid material");
            return 1;
        }
        System.out.println("Please enter the Weight in kilograms of material: ");
        float weight;
        String weightInput = scanner.nextLine().trim();
        try{
            weight = Float.parseFloat(weightInput);
        } catch(NumberFormatException e){
            System.out.println("invalid weight");
            return 1;
        }
        if(weight <= 0) {
            System.out.println("invalid weight");
            return 1;
        }
        System.out.println("Please enter Date of recycling (YYYY-MM-DD): ");
        String date = scanner.nextLine().trim();

        if(date.isEmpty()) {
            System.out.println("invalid date");
            return 1;
        }
        LocalDate dateOfRecycling;
        try{
            dateOfRecycling = LocalDate.parse(date);
        } catch(DateTimeParseException e){
            System.out.println("invalid date");
            return 1;
        }
        RecyclingEvent recyclingEvent = new RecyclingEvent(materialType, weight, dateOfRecycling);
        households.get(id).addRecyclingEvent(recyclingEvent);
        return 0;
    }

    private static final String DATA_FILE = "ecopoints_data.ser";

    public static void saveData(Map<String, Household> households) {
        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(DATA_FILE))) {
            oos.writeObject(households);
            System.out.println("Данные сохранены.");
        } catch (IOException e) {
            System.out.println("Ошибка при сохранении файла: " + e.getMessage());
        }
    }

    public static Map<String, Household> loadData() {
        File file = new File(DATA_FILE);
        if (!file.exists()) {
            return new HashMap<>(); // Первый запуск — файла еще нет
        }
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(file))) {
            return (Map<String, Household>) ois.readObject();
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("Не удалось загрузить данные: " + e.getMessage());
            return new HashMap<>();
        }
    }

}