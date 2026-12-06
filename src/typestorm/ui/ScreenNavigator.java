package typestorm.ui;

import typestorm.model.TypingSession;

/**
 * Navigation contract shared across application screens.
 */
public interface ScreenNavigator {
    void showHome();
    void startTypingTest();
    void showResults(TypingSession session);
    void showResults(TypingSession session, String playerName);
    void showLeaderboard();
}
