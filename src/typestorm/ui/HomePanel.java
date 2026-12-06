package typestorm.ui;

import java.awt.BasicStroke;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.awt.RenderingHints;
import java.awt.geom.Path2D;
import java.awt.geom.RoundRectangle2D;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JComponent;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.SwingConstants;
import typestorm.ui.components.RoundedButton;
import typestorm.ui.components.RoundedPanel;
import typestorm.util.Theme;

/**
 * Home screen featuring the TypeStorm logo, tagline, and main navigation actions.
 */
public class HomePanel extends JPanel {

    public HomePanel(ScreenNavigator navigator) {
        setLayout(new GridBagLayout());
        setBackground(Theme.BACKGROUND);

        RoundedPanel card = new RoundedPanel(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
        card.setLayout(new BoxLayout(card, BoxLayout.Y_AXIS));
        card.setBorder(BorderFactory.createEmptyBorder(44, 52, 44, 52));
        card.setPreferredSize(new Dimension(560, 440));

        // Emblem
        LogoEmblem emblem = new LogoEmblem();
        emblem.setAlignmentX(CENTER_ALIGNMENT);

        // Subtle pill label
        JLabel subtitleBadge = new JLabel("TYPING SPEED RACER", SwingConstants.CENTER);
        subtitleBadge.setFont(Theme.uiFont(Font.BOLD, 11));
        subtitleBadge.setForeground(Theme.ACCENT_DARK_TEXT);
        subtitleBadge.setAlignmentX(CENTER_ALIGNMENT);

        // Main Title
        JLabel titleLabel = new JLabel("TypeStorm", SwingConstants.CENTER);
        titleLabel.setFont(Theme.uiFont(Font.BOLD, 40));
        titleLabel.setForeground(Theme.TEXT_PRIMARY);
        titleLabel.setAlignmentX(CENTER_ALIGNMENT);

        // Tagline
        JLabel taglineLabel = new JLabel("Find your rhythm. Improve your speed.", SwingConstants.CENTER);
        taglineLabel.setFont(Theme.uiFont(Font.PLAIN, 16));
        taglineLabel.setForeground(Theme.TEXT_SECONDARY);
        taglineLabel.setAlignmentX(CENTER_ALIGNMENT);

        // Feature summary pills
        JPanel featureRow = new JPanel(new FlowLayout(FlowLayout.CENTER, 10, 0));
        featureRow.setOpaque(false);
        featureRow.setAlignmentX(CENTER_ALIGNMENT);
        featureRow.add(createFeatureChip("60s Sprint"));
        featureRow.add(createFeatureChip("Live WPM"));
        featureRow.add(createFeatureChip("Accuracy Check"));

        // Action buttons
        JPanel buttonRow = new JPanel(new FlowLayout(FlowLayout.CENTER, 14, 0));
        buttonRow.setOpaque(false);
        buttonRow.setAlignmentX(CENTER_ALIGNMENT);

        RoundedButton startButton = RoundedButton.primary("Start Test");
        startButton.setPreferredSize(new Dimension(176, 48));
        startButton.setFont(Theme.uiFont(Font.BOLD, 15));
        startButton.addActionListener(e -> navigator.startTypingTest());

        RoundedButton leaderboardButton = RoundedButton.secondary("View Leaderboard");
        leaderboardButton.setPreferredSize(new Dimension(186, 48));
        leaderboardButton.setFont(Theme.uiFont(Font.BOLD, 15));
        leaderboardButton.addActionListener(e -> navigator.showLeaderboard());

        buttonRow.add(startButton);
        buttonRow.add(leaderboardButton);

        card.add(emblem);
        card.add(Box.createVerticalStrut(18));
        card.add(subtitleBadge);
        card.add(Box.createVerticalStrut(4));
        card.add(titleLabel);
        card.add(Box.createVerticalStrut(10));
        card.add(taglineLabel);
        card.add(Box.createVerticalStrut(24));
        card.add(featureRow);
        card.add(Box.createVerticalStrut(32));
        card.add(buttonRow);

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.gridx = 0;
        gbc.gridy = 0;
        gbc.insets = new Insets(24, 24, 24, 24);
        add(card, gbc);
    }

    private JComponent createFeatureChip(String text) {
        RoundedPanel chip = new RoundedPanel(Theme.PILL_RADIUS, Theme.SURFACE_MUTED, Theme.BORDER_SUBTLE);
        chip.setLayout(new BorderLayout());
        chip.setBorder(BorderFactory.createEmptyBorder(6, 14, 6, 14));

        JLabel label = new JLabel(text);
        label.setFont(Theme.uiFont(Font.PLAIN, 12));
        label.setForeground(Theme.TEXT_SECONDARY);
        chip.add(label, BorderLayout.CENTER);
        return chip;
    }

    /**
     * Minimal custom-drawn pastel lavender emblem representing speed & rhythm.
     */
    private static class LogoEmblem extends JComponent {

        LogoEmblem() {
            Dimension size = new Dimension(60, 60);
            setPreferredSize(size);
            setMinimumSize(size);
            setMaximumSize(size);
        }

        @Override
        protected void paintComponent(Graphics g) {
            Graphics2D g2 = (Graphics2D) g.create();
            try {
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

                g2.setColor(Theme.LAVENDER_SOFT);
                g2.fill(new RoundRectangle2D.Float(0, 0, getWidth() - 1f, getHeight() - 1f, 18, 18));

                g2.setColor(Theme.LAVENDER_BORDER);
                g2.setStroke(new BasicStroke(1.2f));
                g2.draw(new RoundRectangle2D.Float(0.6f, 0.6f, getWidth() - 2.2f, getHeight() - 2.2f, 18, 18));

                // Minimal lightning / keystroke accent path
                Path2D bolt = new Path2D.Float();
                bolt.moveTo(33, 13);
                bolt.lineTo(20, 32);
                bolt.lineTo(29, 32);
                bolt.lineTo(26, 47);
                bolt.lineTo(40, 27);
                bolt.lineTo(31, 27);
                bolt.closePath();

                g2.setColor(Theme.ACCENT_PRIMARY);
                g2.fill(bolt);
            } finally {
                g2.dispose();
            }
        }
    }
}
