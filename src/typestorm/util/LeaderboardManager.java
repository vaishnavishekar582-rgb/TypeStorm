package typestorm.util;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import typestorm.model.LeaderboardEntry;

/**
 * Handles reading, writing, and sorting leaderboard records in a local file.
 */
public class LeaderboardManager {

    private final Path storagePath;

    public LeaderboardManager() {
        this.storagePath = resolveStoragePath();
    }

    public LeaderboardManager(Path storagePath) {
        this.storagePath = storagePath;
    }

    private static Path resolveStoragePath() {
        Path directData = Paths.get("data");
        if (Files.isDirectory(directData) || Files.isDirectory(Paths.get("src"))) {
            return directData.resolve("leaderboard.txt");
        }
        // Handle running from inside the compiled output folder (e.g., out/)
        Path parentData = Paths.get("..", "data");
        if (Files.isDirectory(parentData) || Files.isDirectory(Paths.get("..", "src"))) {
            return parentData.resolve("leaderboard.txt");
        }
        return directData.resolve("leaderboard.txt");
    }

    public Path getStoragePath() {
        return storagePath;
    }

    /**
     * Loads all valid leaderboard entries from disk and sorts them highest-to-lowest.
     */
    public List<LeaderboardEntry> loadEntries() throws IOException {
        List<LeaderboardEntry> entries = new ArrayList<>();
        if (!Files.exists(storagePath)) {
            return entries;
        }
        try (BufferedReader reader = Files.newBufferedReader(storagePath, StandardCharsets.UTF_8)) {
            String line;
            while ((line = reader.readLine()) != null) {
                LeaderboardEntry entry = LeaderboardEntry.fromFileLine(line);
                if (entry != null) {
                    entries.add(entry);
                }
            }
        }
        Collections.sort(entries);
        return entries;
    }

    /**
     * Adds a new entry, sorts the leaderboard from highest to lowest WPM,
     * and persists all records back to disk.
     */
    public List<LeaderboardEntry> addEntry(LeaderboardEntry newEntry) throws IOException {
        List<LeaderboardEntry> entries = loadEntries();
        entries.add(newEntry);
        Collections.sort(entries);
        writeEntries(entries);
        return entries;
    }

    /**
     * Clears all saved leaderboard records.
     */
    public void clearEntries() throws IOException {
        writeEntries(Collections.emptyList());
    }

    private void writeEntries(List<LeaderboardEntry> entries) throws IOException {
        Path parent = storagePath.getParent();
        if (parent != null && !Files.exists(parent)) {
            Files.createDirectories(parent);
        }
        try (BufferedWriter writer = Files.newBufferedWriter(storagePath, StandardCharsets.UTF_8)) {
            for (LeaderboardEntry entry : entries) {
                writer.write(entry.toFileLine());
                writer.newLine();
            }
        }
    }
}
