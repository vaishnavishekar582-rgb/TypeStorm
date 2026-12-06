package typestorm;

import javax.swing.SwingUtilities;
import javax.swing.UIManager;
import typestorm.ui.MainFrame;

/**
 * Entry point for the TypeStorm - Typing Speed Racer desktop application.
 */
public class Main {

    public static void main(String[] args) {
        // Ensure smooth font rendering on desktop displays
        System.setProperty("awt.useSystemAAFontSettings", "on");
        System.setProperty("swing.aatext", "true");

        try {
            UIManager.setLookAndFeel(UIManager.getCrossPlatformLookAndFeelClassName());
        } catch (Exception ignored) {
            // Fall back to default Swing Look and Feel if unavailable
        }

        SwingUtilities.invokeLater(() -> {
            MainFrame frame = new MainFrame();
            frame.setVisible(true);
        });
    }
}
