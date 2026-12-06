package typestorm.model;

import java.util.Arrays;
import java.util.List;
import java.util.Random;

/**
 * Provides randomly selected sentences for typing speed tests.
 */
public final class SentenceProvider {

    private static final List<String> SENTENCES = Arrays.asList(
            "Quiet mornings invite steady focus, letting your fingers glide across every key with calm precision and effortless rhythm.",
            "True typing speed grows naturally when accuracy comes first, because smooth habits outlast hurried bursts on any keyboard.",
            "Sunlight drifted across the wooden desk as the programmer refined the final function and watched every test turn bright green.",
            "Small daily practice sessions build lasting muscle memory, turning difficult punctuation and long phrases into second nature.",
            "A minimal workspace clears away noisy distractions so your attention stays anchored on the next word and the steady beat ahead.",
            "Great software feels effortless to use because someone cared deeply about clarity, gentle spacing, and every subtle detail.",
            "Keep your posture relaxed, let your wrists hover lightly above the keys, and trust your rhythm as the words flow forward.",
            "Clouds drifted slowly above the quiet harbor while distant bells marked the turn of another calm and bright afternoon.",
            "Consistent rhythm beats frantic rushing every time, helping you maintain sharp accuracy through every single line of text.",
            "Learning to type without glancing down opens a direct bridge between clear thought and crisp words across the screen.",
            "Soft rain tapped gently on the windowpane while warm tea steamed beside a notebook filled with fresh design sketches.",
            "Clean code reads like a well-told story, guiding the next reader gracefully from one clear idea straight into another.",
            "Steady breathing keeps your hands relaxed during a fast sprint, preventing small slips from breaking your natural momentum.",
            "Every keystroke adds up when you stay patient, notice common patterns, and correct small mistakes with quiet confidence.",
            "Twilight painted the skyline in pale lavender and amber while city lights began sparkling along the winding riverfront.",
            "Balanced spacing, thoughtful typography, and calm colors transform an ordinary utility into something joyful to open daily.",
            "Focus on reading one phrase ahead of your fingers so transitions between familiar words feel seamless and smooth.",
            "Fresh mountain air greeted the early hikers as golden light spilled quietly across the misty pine valley far below.",
            "Precision is never an accident; it comes from deliberate repetition, honest feedback, and patience with steady progress.",
            "A gentle breeze stirred the courtyard leaves while musicians tuned their strings before the evening concert finally began."
    );

    private static final Random RANDOM = new Random();

    private SentenceProvider() {
    }

    /**
     * Returns a random sentence, avoiding repeating the immediately previous sentence.
     */
    public static String getRandomSentence(String previousSentence) {
        if (SENTENCES.size() == 1) {
            return SENTENCES.get(0);
        }
        String candidate;
        do {
            candidate = SENTENCES.get(RANDOM.nextInt(SENTENCES.size()));
        } while (candidate.equals(previousSentence));
        return candidate;
    }

    public static String getRandomSentence() {
        return getRandomSentence(null);
    }
}
