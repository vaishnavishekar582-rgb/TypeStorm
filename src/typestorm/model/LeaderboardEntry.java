package typestorm.model;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Objects;

/**
 * Represents a saved leaderboard score entry for a player.
 */
public class LeaderboardEntry implements Comparable<LeaderboardEntry> {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy");

    private final String playerName;
    private final int wpm;
    private final double accuracy;
    private final int errors;
    private final String dateText;

    public LeaderboardEntry(String playerName, int wpm, double accuracy, int errors, String dateText) {
        this.playerName = sanitizeName(playerName);
        this.wpm = Math.max(0, wpm);
        this.accuracy = Math.max(0.0, Math.min(100.0, accuracy));
        this.errors = Math.max(0, errors);
        this.dateText = (dateText == null || dateText.trim().isEmpty())
                ? LocalDate.now().format(DATE_FORMATTER)
                : dateText.trim();
    }

    public LeaderboardEntry(String playerName, int wpm, double accuracy, int errors) {
        this(playerName, wpm, accuracy, errors, LocalDate.now().format(DATE_FORMATTER));
    }

    public static String sanitizeName(String rawName) {
        if (rawName == null) {
            return "Player";
        }
        String cleaned = rawName.trim()
                .replace("|", "/")
                .replace("\r", " ")
                .replace("\n", " ")
                .replaceAll("\\s+", " ");
        if (cleaned.isEmpty()) {
            return "Player";
        }
        if (cleaned.length() > 24) {
            return cleaned.substring(0, 24).trim();
        }
        return cleaned;
    }

    public String getPlayerName() {
        return playerName;
    }

    public int getWpm() {
        return wpm;
    }

    public double getAccuracy() {
        return accuracy;
    }

    public int getErrors() {
        return errors;
    }

    public String getDateText() {
        return dateText;
    }

    /**
     * Serializes this entry into a single pipe-delimited line for file storage.
     */
    public String toFileLine() {
        return String.format(Locale.US, "%s|%d|%.1f|%d|%s",
                playerName,
                wpm,
                accuracy,
                errors,
                dateText.replace("|", "/"));
    }

    /**
     * Parses a pipe-delimited line from the leaderboard file.
     * Returns null if the line is empty or invalid.
     */
    public static LeaderboardEntry fromFileLine(String line) {
        if (line == null || line.trim().isEmpty()) {
            return null;
        }
        String[] parts = line.split("\\|");
        if (parts.length < 2) {
            return null;
        }
        try {
            String name = parts[0].trim();
            if (name.isEmpty()) {
                return null;
            }
            int parsedWpm = Integer.parseInt(parts[1].trim());
            double parsedAccuracy = (parts.length >= 3) ? Double.parseDouble(parts[2].trim()) : 100.0;
            int parsedErrors = (parts.length >= 4) ? Integer.parseInt(parts[3].trim()) : 0;
            String parsedDate = (parts.length >= 5) ? parts[4].trim() : "";
            return new LeaderboardEntry(name, parsedWpm, parsedAccuracy, parsedErrors, parsedDate);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    /**
     * Sorts scores from highest WPM to lowest WPM, breaking ties by higher accuracy,
     * then fewer errors.
     */
    @Override
    public int compareTo(LeaderboardEntry other) {
        int wpmCompare = Integer.compare(other.wpm, this.wpm);
        if (wpmCompare != 0) {
            return wpmCompare;
        }
        int accCompare = Double.compare(other.accuracy, this.accuracy);
        if (accCompare != 0) {
            return accCompare;
        }
        return Integer.compare(this.errors, other.errors);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof LeaderboardEntry)) return false;
        LeaderboardEntry that = (LeaderboardEntry) o;
        return wpm == that.wpm
                && Double.compare(that.accuracy, accuracy) == 0
                && errors == that.errors
                && Objects.equals(playerName, that.playerName)
                && Objects.equals(dateText, that.dateText);
    }

    @Override
    public int hashCode() {
        return Objects.hash(playerName, wpm, accuracy, errors, dateText);
    }
}
