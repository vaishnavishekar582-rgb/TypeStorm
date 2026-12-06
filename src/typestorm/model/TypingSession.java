package typestorm.model;

/**
 * Tracks state, live WPM, accuracy, errors, and 60-second countdown timing
 * for a single typing test session.
 */
public class TypingSession {

    public static final int TEST_DURATION_SECONDS = 60;

    private final String targetSentence;
    private String typedText = "";

    private boolean started = false;
    private boolean finished = false;
    private boolean sentenceCompleted = false;
    private boolean manuallySubmitted = false;

    private long startTimeMillis = 0L;
    private long endTimeMillis = 0L;

    private int totalKeystrokes = 0;
    private int errorKeystrokes = 0;

    public TypingSession(String targetSentence) {
        this.targetSentence = (targetSentence == null) ? "" : targetSentence;
    }

    public String getTargetSentence() {
        return targetSentence;
    }

    public String getTypedText() {
        return typedText;
    }

    public boolean isStarted() {
        return started;
    }

    public boolean isFinished() {
        return finished;
    }

    public boolean isSentenceCompleted() {
        return sentenceCompleted;
    }

    public boolean isManuallySubmitted() {
        return manuallySubmitted;
    }

    /**
     * Ends the typing session early when the user clicks Submit.
     */
    public void submitEarly() {
        if (!finished) {
            this.manuallySubmitted = true;
            finish();
        }
    }

    /**
     * Updates the typed input text, starts the timer on the first keystroke,
     * records newly typed errors, and marks completion if the sentence ends.
     */
    public void updateInput(String newTypedText) {
        if (finished) {
            return;
        }
        String safeNew = (newTypedText == null) ? "" : newTypedText;
        if (safeNew.length() > targetSentence.length()) {
            safeNew = safeNew.substring(0, targetSentence.length());
        }

        if (!started && !safeNew.isEmpty()) {
            started = true;
            startTimeMillis = System.currentTimeMillis();
        }

        // Count keystrokes and errors for newly inserted characters
        if (safeNew.length() > typedText.length()) {
            if (safeNew.startsWith(typedText)) {
                for (int i = typedText.length(); i < safeNew.length(); i++) {
                    totalKeystrokes++;
                    if (safeNew.charAt(i) != targetSentence.charAt(i)) {
                        errorKeystrokes++;
                    }
                }
            } else {
                // Fallback if characters were inserted in the middle
                int addedCount = safeNew.length() - typedText.length();
                totalKeystrokes += addedCount;
                int commonPrefix = 0;
                while (commonPrefix < typedText.length()
                        && commonPrefix < safeNew.length()
                        && typedText.charAt(commonPrefix) == safeNew.charAt(commonPrefix)) {
                    commonPrefix++;
                }
                for (int i = commonPrefix; i < commonPrefix + addedCount && i < safeNew.length(); i++) {
                    if (safeNew.charAt(i) != targetSentence.charAt(i)) {
                        errorKeystrokes++;
                    }
                }
            }
        }

        this.typedText = safeNew;

        if (!targetSentence.isEmpty() && this.typedText.length() >= targetSentence.length()) {
            this.sentenceCompleted = true;
            finish();
        }
    }

    /**
     * Ends the typing session and freezes elapsed time.
     */
    public void finish() {
        if (finished) {
            return;
        }
        finished = true;
        long now = System.currentTimeMillis();
        if (!started) {
            startTimeMillis = now;
        }
        long maxEndTime = startTimeMillis + (TEST_DURATION_SECONDS * 1000L);
        endTimeMillis = Math.min(now, maxEndTime);
    }

    public long getElapsedMillis() {
        if (!started) {
            return 0L;
        }
        long referenceEnd = finished ? endTimeMillis : System.currentTimeMillis();
        long elapsed = Math.max(0L, referenceEnd - startTimeMillis);
        return Math.min(elapsed, TEST_DURATION_SECONDS * 1000L);
    }

    public int getRemainingSeconds() {
        if (!started) {
            return TEST_DURATION_SECONDS;
        }
        if (finished && !sentenceCompleted) {
            return 0;
        }
        long elapsedSeconds = getElapsedMillis() / 1000L;
        return (int) Math.max(0L, TEST_DURATION_SECONDS - elapsedSeconds);
    }

    public boolean isTimeUp() {
        return started && getElapsedMillis() >= (TEST_DURATION_SECONDS * 1000L);
    }

    public int getCorrectCharacterCount() {
        int limit = Math.min(typedText.length(), targetSentence.length());
        int correct = 0;
        for (int i = 0; i < limit; i++) {
            if (typedText.charAt(i) == targetSentence.charAt(i)) {
                correct++;
            }
        }
        return correct;
    }

    public int getCurrentIncorrectCount() {
        return Math.max(0, Math.min(typedText.length(), targetSentence.length()) - getCorrectCharacterCount());
    }

    /**
     * Returns net Words Per Minute (5 correct characters = 1 word).
     */
    public int getWpm() {
        if (!started) {
            return 0;
        }
        int correctChars = getCorrectCharacterCount();
        if (correctChars == 0) {
            return 0;
        }
        // Floor elapsed time at 1 second to avoid unrealistic spikes on the very first keystroke
        double minutes = Math.max(getElapsedMillis(), 1000L) / 60000.0;
        return (int) Math.round((correctChars / 5.0) / minutes);
    }

    /**
     * Returns typing accuracy percentage (0.0 to 100.0).
     */
    public double getAccuracyPercentage() {
        if (totalKeystrokes == 0) {
            return finished ? 0.0 : 100.0;
        }
        int correctKeystrokes = Math.max(0, totalKeystrokes - errorKeystrokes);
        return (correctKeystrokes * 100.0) / totalKeystrokes;
    }

    public int getTotalErrors() {
        return Math.max(errorKeystrokes, getCurrentIncorrectCount());
    }

    public double getProgressFraction() {
        if (targetSentence.isEmpty()) {
            return 0.0;
        }
        return Math.min(1.0, typedText.length() / (double) targetSentence.length());
    }
}
