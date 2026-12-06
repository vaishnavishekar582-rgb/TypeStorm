package typestorm.util;

import java.awt.Color;
import java.awt.Font;
import java.awt.GraphicsEnvironment;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Central visual design tokens for TypeStorm's minimal aesthetic.
 */
public final class Theme {

    // Core surface and text colors
    public static final Color BACKGROUND = new Color(248, 247, 244);       // Warm off-white
    public static final Color SURFACE = new Color(255, 255, 255);          // Pure card white
    public static final Color SURFACE_MUTED = new Color(244, 242, 248);    // Soft tinted well
    public static final Color BORDER_SUBTLE = new Color(232, 228, 242);    // Delicate lavender border

    public static final Color TEXT_PRIMARY = new Color(38, 38, 44);        // Dark charcoal
    public static final Color TEXT_SECONDARY = new Color(110, 110, 126);   // Muted slate
    public static final Color TEXT_MUTED = new Color(156, 156, 172);       // Subtle placeholder/upcoming

    // Soft lavender & pastel purple accents
    public static final Color ACCENT_PRIMARY = new Color(142, 117, 232);   // Pastel purple
    public static final Color ACCENT_HOVER = new Color(126, 99, 224);      // Hover pastel purple
    public static final Color ACCENT_PRESSED = new Color(109, 82, 210);    // Pressed pastel purple
    public static final Color ACCENT_DARK_TEXT = new Color(76, 61, 132);   // Deep lavender ink

    public static final Color LAVENDER_SOFT = new Color(237, 233, 254);    // Soft lavender fill
    public static final Color LAVENDER_HOVER = new Color(226, 219, 252);   // Soft lavender hover
    public static final Color LAVENDER_BORDER = new Color(211, 200, 248);  // Soft lavender outline

    // Feedback colors (soft green & soft red)
    public static final Color CORRECT_TEXT = new Color(36, 110, 79);
    public static final Color CORRECT_BG = new Color(228, 246, 236);
    public static final Color ERROR_TEXT = new Color(192, 62, 82);
    public static final Color ERROR_BG = new Color(253, 234, 238);

    // Radii and layout spacing
    public static final int CARD_RADIUS = 20;
    public static final int BUTTON_RADIUS = 14;
    public static final int INPUT_RADIUS = 14;
    public static final int PILL_RADIUS = 999;

    private static final String UI_FONT_NAME = resolveFont(
            new String[] { "Segoe UI", "Inter", "SF Pro Display", "SansSerif" },
            Font.SANS_SERIF
    );

    private static final String MONO_FONT_NAME = resolveFont(
            new String[] { "Consolas", "JetBrains Mono", "Cascadia Mono", "Monospaced" },
            Font.MONOSPACED
    );

    private Theme() {
    }

    private static String resolveFont(String[] preferred, String fallback) {
        try {
            String[] available = GraphicsEnvironment.getLocalGraphicsEnvironment().getAvailableFontFamilyNames();
            Set<String> availableSet = new HashSet<>(Arrays.asList(available));
            for (String candidate : preferred) {
                if (availableSet.contains(candidate)) {
                    return candidate;
                }
            }
        } catch (Exception ignored) {
            // Fall back safely in headless or restricted environments
        }
        return fallback;
    }

    public static Font uiFont(int style, int size) {
        return new Font(UI_FONT_NAME, style, size);
    }

    public static Font monoFont(int style, int size) {
        return new Font(MONO_FONT_NAME, style, size);
    }
}
