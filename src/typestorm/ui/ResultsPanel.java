package typestorm.ui;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.GridLayout;
import java.awt.Insets;
import java.io.IOException;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.SwingConstants;
import javax.swing.SwingUtilities;
import typestorm.model.LeaderboardEntry;
import typestorm.model.TypingSession;
import typestorm.ui.components.RoundedButton;
import typestorm.ui.components.RoundedPanel;
import typestorm.ui.components.RoundedTextField;
import typestorm.util.LeaderboardManager;
import typestorm.util.Theme;

/**
 * Results screen displaying final WPM, accuracy percentage, total errors,
 * leaderboard score saving, Try Again, and Home actions.
 */
public class ResultsPanel extends JPanel {

    private final LeaderboardManager leaderboardManager;

    private final JLabel completionBadge;
    private final JLabel headlineLabel;
    private final JLabel wpmValueLabel;
    private final JLabel accuracyValueLabel;
    private final JLabel errorsValueLabel;

    private final RoundedTextField nameField;
    private final RoundedButton saveScoreButton;
    private final JLabel saveStatusLabel;

    private int currentWpm = 0;
    private double currentAccuracy = 0.0;
    private int currentErrors = 0;
    private boolean scoreSaved = false;

    public ResultsPanel(ScreenNavigator navigator, LeaderboardManager leaderboardManager) {
        this.leaderboardManager = leaderboardManager;

        setLayout(new GridBagLayout());
        setBackground(Theme.BACKGROUND);

        RoundedPanel container = new RoundedPanel(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
        container.setLayout(new BoxLayout(container, BoxLayout.Y_AXIS));
        container.setBorder(BorderFactory.createEmptyBorder(36, 44, 36, 44));
        container.setPreferredSize(new Dimension(640, 540));

        // Top badge & headline
        RoundedPanel badgePanel = new RoundedPanel(Theme.PILL_RADIUS, Theme.LAVENDER_SOFT, Theme.LAVENDER_BORDER);
        badgePanel.setLayout(new BorderLayout());
        badgePanel.setBorder(BorderFactory.createEmptyBorder(5, 14, 5, 14));
        badgePanel.setMaximumSize(new Dimension(220, 28));
        badgePanel.setAlignmentX(CENTER_ALIGNMENT);

        completionBadge = new JLabel("TEST COMPLETE", SwingConstants.CENTER);
        completionBadge.setFont(Theme.uiFont(Font.BOLD, 11));
        completionBadge.setForeground(Theme.ACCENT_DARK_TEXT);
        badgePanel.add(completionBadge, BorderLayout.CENTER);

        headlineLabel = new JLabel("Your Typing Results", SwingConstants.CENTER);
        headlineLabel.setFont(Theme.uiFont(Font.BOLD, 30));
        headlineLabel.setForeground(Theme.TEXT_PRIMARY);
        headlineLabel.setAlignmentX(CENTER_ALIGNMENT);

        // 3 Metric Cards
        JPanel statsGrid = new JPanel(new GridLayout(1, 3, 14, 0));
        statsGrid.setOpaque(false);
        statsGrid.setAlignmentX(CENTER_ALIGNMENT);
        statsGrid.setMaximumSize(new Dimension(Integer.MAX_VALUE, 124));

        wpmValueLabel = new JLabel("0", SwingConstants.CENTER);
        accuracyValueLabel = new JLabel("0.0%", SwingConstants.CENTER);
        errorsValueLabel = new JLabel("0", SwingConstants.CENTER);

        statsGrid.add(createStatCard("FINAL WPM", wpmValueLabel, "words / min",
                Theme.LAVENDER_SOFT, Theme.LAVENDER_BORDER, Theme.ACCENT_DARK_TEXT));
        statsGrid.add(createStatCard("ACCURACY", accuracyValueLabel, "precision",
                Theme.SURFACE_MUTED, Theme.BORDER_SUBTLE, Theme.CORRECT_TEXT));
        statsGrid.add(createStatCard("TOTAL ERRORS", errorsValueLabel, "mistakes",
                Theme.SURFACE_MUTED, Theme.BORDER_SUBTLE, Theme.TEXT_PRIMARY));

        // Leaderboard Save Card
        RoundedPanel saveCard = new RoundedPanel(16, Theme.SURFACE_MUTED, Theme.BORDER_SUBTLE);
        saveCard.setLayout(new BoxLayout(saveCard, BoxLayout.Y_AXIS));
        saveCard.setBorder(BorderFactory.createEmptyBorder(18, 22, 16, 22));
        saveCard.setAlignmentX(CENTER_ALIGNMENT);

        JLabel savePromptLabel = new JLabel("Submit your score to the leaderboard");
        savePromptLabel.setFont(Theme.uiFont(Font.BOLD, 14));
        savePromptLabel.setForeground(Theme.TEXT_PRIMARY);
        savePromptLabel.setAlignmentX(CENTER_ALIGNMENT);

        JPanel inputRow = new JPanel(new FlowLayout(FlowLayout.CENTER, 10, 0));
        inputRow.setOpaque(false);
        inputRow.setAlignmentX(CENTER_ALIGNMENT);

        nameField = new RoundedTextField("Enter your name");
        nameField.setPreferredSize(new Dimension(260, 44));
        nameField.addActionListener(e -> handleSaveScore());

        saveScoreButton = RoundedButton.primary("Submit Score");
        saveScoreButton.setPreferredSize(new Dimension(148, 44));
        saveScoreButton.addActionListener(e -> handleSaveScore());

        inputRow.add(nameField);
        inputRow.add(saveScoreButton);

        saveStatusLabel = new JLabel(" ", SwingConstants.CENTER);
        saveStatusLabel.setFont(Theme.uiFont(Font.PLAIN, 12));
        saveStatusLabel.setForeground(Theme.TEXT_SECONDARY);
        saveStatusLabel.setAlignmentX(CENTER_ALIGNMENT);

        saveCard.add(savePromptLabel);
        saveCard.add(Box.createVerticalStrut(12));
        saveCard.add(inputRow);
        saveCard.add(Box.createVerticalStrut(8));
        saveCard.add(saveStatusLabel);

        // Action Buttons
        JPanel actionRow = new JPanel(new FlowLayout(FlowLayout.CENTER, 12, 0));
        actionRow.setOpaque(false);
        actionRow.setAlignmentX(CENTER_ALIGNMENT);

        RoundedButton tryAgainButton = RoundedButton.primary("Try Again");
        tryAgainButton.setPreferredSize(new Dimension(148, 44));
        tryAgainButton.addActionListener(e -> navigator.startTypingTest());

        RoundedButton leaderboardButton = RoundedButton.secondary("View Leaderboard");
        leaderboardButton.setPreferredSize(new Dimension(172, 44));
        leaderboardButton.addActionListener(e -> navigator.showLeaderboard());

        RoundedButton homeButton = RoundedButton.ghost("Home");
        homeButton.setPreferredSize(new Dimension(108, 44));
        homeButton.addActionListener(e -> navigator.showHome());

        actionRow.add(tryAgainButton);
        actionRow.add(leaderboardButton);
        actionRow.add(homeButton);

        container.add(badgePanel);
        container.add(Box.createVerticalStrut(10));
        container.add(headlineLabel);
        container.add(Box.createVerticalStrut(24));
        container.add(statsGrid);
        container.add(Box.createVerticalStrut(22));
        container.add(saveCard);
        container.add(Box.createVerticalStrut(24));
        container.add(actionRow);

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.gridx = 0;
        gbc.gridy = 0;
        gbc.insets = new Insets(20, 24, 20, 24);
        add(container, gbc);
    }

    private RoundedPanel createStatCard(
            String title,
            JLabel valueLabel,
            String caption,
            Color bg,
            Color border,
            Color valueColor) {

        RoundedPanel card = new RoundedPanel(16, bg, border);
        card.setLayout(new BoxLayout(card, BoxLayout.Y_AXIS));
        card.setBorder(BorderFactory.createEmptyBorder(16, 12, 16, 12));

        JLabel titleLbl = new JLabel(title, SwingConstants.CENTER);
        titleLbl.setFont(Theme.uiFont(Font.BOLD, 11));
        titleLbl.setForeground(Theme.TEXT_MUTED);
        titleLbl.setAlignmentX(CENTER_ALIGNMENT);

        valueLabel.setFont(Theme.monoFont(Font.BOLD, 34));
        valueLabel.setForeground(valueColor);
        valueLabel.setAlignmentX(CENTER_ALIGNMENT);

        JLabel captionLbl = new JLabel(caption, SwingConstants.CENTER);
        captionLbl.setFont(Theme.uiFont(Font.PLAIN, 12));
        captionLbl.setForeground(Theme.TEXT_SECONDARY);
        captionLbl.setAlignmentX(CENTER_ALIGNMENT);

        card.add(titleLbl);
        card.add(Box.createVerticalStrut(6));
        card.add(valueLabel);
        card.add(Box.createVerticalStrut(4));
        card.add(captionLbl);
        return card;
    }

    /**
     * Populates the Results screen with metrics from a finished typing session.
     */
    public void displaySession(TypingSession session) {
        displaySession(session, "");
    }

    /**
     * Populates the Results screen and automatically submits the score if a player name was provided.
     */
    public void displaySession(TypingSession session, String prefilledName) {
        currentWpm = session.getWpm();
        currentAccuracy = session.getAccuracyPercentage();
        currentErrors = session.getTotalErrors();
        scoreSaved = false;

        if (session.isManuallySubmitted()) {
            completionBadge.setText("TEST SUBMITTED");
        } else if (session.isSentenceCompleted()) {
            completionBadge.setText("SENTENCE COMPLETED");
        } else {
            completionBadge.setText("TIME'S UP");
        }
        headlineLabel.setText(pickEncouragingHeadline(currentWpm, currentAccuracy));

        wpmValueLabel.setText(String.valueOf(currentWpm));
        accuracyValueLabel.setText(String.format("%.1f%%", currentAccuracy));
        errorsValueLabel.setText(String.valueOf(currentErrors));
        errorsValueLabel.setForeground(currentErrors > 0 ? Theme.ERROR_TEXT : Theme.TEXT_PRIMARY);

        String trimmedName = (prefilledName == null) ? "" : prefilledName.trim();
        nameField.setText(trimmedName);
        nameField.setEnabled(true);
        saveScoreButton.setEnabled(true);
        saveScoreButton.setText("Submit Score");
        saveStatusLabel.setText(" ");
        saveStatusLabel.setForeground(Theme.TEXT_SECONDARY);

        if (!trimmedName.isEmpty()) {
            handleSaveScore();
        } else {
            SwingUtilities.invokeLater(() -> nameField.requestFocusInWindow());
        }
    }

    private String pickEncouragingHeadline(int wpm, double accuracy) {
        if (wpm == 0) {
            return "Ready for Another Run";
        }
        if (wpm >= 70 && accuracy >= 95.0) {
            return "Blazing Speed & Rhythm!";
        }
        if (wpm >= 45 && accuracy >= 90.0) {
            return "Smooth & Steady Flow!";
        }
        return "Nice Typing Session!";
    }

    private void handleSaveScore() {
        if (scoreSaved) {
            return;
        }
        String rawName = nameField.getText();
        if (rawName == null || rawName.trim().isEmpty()) {
            saveStatusLabel.setForeground(Theme.ERROR_TEXT);
            saveStatusLabel.setText("Please enter your name before submitting.");
            nameField.requestFocusInWindow();
            return;
        }

        LeaderboardEntry entry = new LeaderboardEntry(rawName, currentWpm, currentAccuracy, currentErrors);
        try {
            leaderboardManager.addEntry(entry);
            scoreSaved = true;
            nameField.setEnabled(false);
            saveScoreButton.setEnabled(false);
            saveScoreButton.setText("Submitted");
            saveStatusLabel.setForeground(Theme.CORRECT_TEXT);
            saveStatusLabel.setText("Submitted \"" + entry.getPlayerName() + "\" (" + currentWpm + " WPM) to leaderboard.");
        } catch (IOException ex) {
            saveStatusLabel.setForeground(Theme.ERROR_TEXT);
            saveStatusLabel.setText("Unable to save leaderboard file: " + ex.getMessage());
        }
    }
}
