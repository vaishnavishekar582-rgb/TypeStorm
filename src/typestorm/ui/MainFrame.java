package typestorm.ui;

import java.awt.CardLayout;
import java.awt.Dimension;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import javax.swing.JFrame;
import javax.swing.JPanel;
import typestorm.model.TypingSession;
import typestorm.util.LeaderboardManager;
import typestorm.util.Theme;

/**
 * Main application window managing navigation between Home, Typing Test,
 * Results, and Leaderboard screens.
 */
public class MainFrame extends JFrame implements ScreenNavigator {

    private static final String SCREEN_HOME = "HOME";
    private static final String SCREEN_TEST = "TEST";
    private static final String SCREEN_RESULTS = "RESULTS";
    private static final String SCREEN_LEADERBOARD = "LEADERBOARD";

    private final CardLayout cardLayout;
    private final JPanel rootContainer;

    private final HomePanel homePanel;
    private final TypingTestPanel typingTestPanel;
    private final ResultsPanel resultsPanel;
    private final LeaderboardPanel leaderboardPanel;

    public MainFrame() {
        super("TypeStorm \u2013 Typing Speed Racer");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(960, 680);
        setMinimumSize(new Dimension(780, 620));
        setLocationRelativeTo(null);
        getContentPane().setBackground(Theme.BACKGROUND);

        LeaderboardManager leaderboardManager = new LeaderboardManager();

        cardLayout = new CardLayout();
        rootContainer = new JPanel(cardLayout);
        rootContainer.setBackground(Theme.BACKGROUND);

        homePanel = new HomePanel(this);
        typingTestPanel = new TypingTestPanel(this);
        resultsPanel = new ResultsPanel(this, leaderboardManager);
        leaderboardPanel = new LeaderboardPanel(this, leaderboardManager);

        rootContainer.add(homePanel, SCREEN_HOME);
        rootContainer.add(typingTestPanel, SCREEN_TEST);
        rootContainer.add(resultsPanel, SCREEN_RESULTS);
        rootContainer.add(leaderboardPanel, SCREEN_LEADERBOARD);

        setContentPane(rootContainer);

        addWindowListener(new WindowAdapter() {
            @Override
            public void windowClosing(WindowEvent e) {
                typingTestPanel.stopTimer();
            }
        });

        showHome();
    }

    @Override
    public void showHome() {
        typingTestPanel.stopTimer();
        cardLayout.show(rootContainer, SCREEN_HOME);
    }

    @Override
    public void startTypingTest() {
        cardLayout.show(rootContainer, SCREEN_TEST);
        typingTestPanel.startNewSession();
    }

    @Override
    public void showResults(TypingSession session) {
        showResults(session, "");
    }

    @Override
    public void showResults(TypingSession session, String playerName) {
        typingTestPanel.stopTimer();
        resultsPanel.displaySession(session, playerName);
        cardLayout.show(rootContainer, SCREEN_RESULTS);
    }

    @Override
    public void showLeaderboard() {
        typingTestPanel.stopTimer();
        leaderboardPanel.refreshData();
        cardLayout.show(rootContainer, SCREEN_LEADERBOARD);
    }
}
