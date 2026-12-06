package typestorm.ui;

import java.awt.BorderLayout;
import java.awt.CardLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.io.IOException;
import java.util.List;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.SwingConstants;
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.JTableHeader;
import typestorm.model.LeaderboardEntry;
import typestorm.ui.components.RoundedButton;
import typestorm.ui.components.RoundedPanel;
import typestorm.util.LeaderboardManager;
import typestorm.util.Theme;

/**
 * Leaderboard screen showing locally stored player scores sorted from highest to lowest WPM.
 */
public class LeaderboardPanel extends JPanel {

    private static final String CARD_TABLE = "TABLE";
    private static final String CARD_EMPTY = "EMPTY";

    private final ScreenNavigator navigator;
    private final LeaderboardManager leaderboardManager;

    private final DefaultTableModel tableModel;
    private final JTable table;
    private final CardLayout contentCards;
    private final JPanel contentHolder;
    private final JLabel countLabel;
    private final JLabel errorBanner;
    private final RoundedButton clearButton;

    public LeaderboardPanel(ScreenNavigator navigator, LeaderboardManager leaderboardManager) {
        this.navigator = navigator;
        this.leaderboardManager = leaderboardManager;

        setLayout(new BorderLayout(0, 18));
        setBackground(Theme.BACKGROUND);
        setBorder(BorderFactory.createEmptyBorder(26, 40, 28, 40));

        // Top Header
        JPanel headerPanel = new JPanel(new BorderLayout(16, 0));
        headerPanel.setOpaque(false);

        JPanel titleGroup = new JPanel();
        titleGroup.setLayout(new BoxLayout(titleGroup, BoxLayout.Y_AXIS));
        titleGroup.setOpaque(false);

        JLabel titleLabel = new JLabel("Leaderboard");
        titleLabel.setFont(Theme.uiFont(Font.BOLD, 28));
        titleLabel.setForeground(Theme.TEXT_PRIMARY);

        JLabel subtitleLabel = new JLabel("Highest typing speeds saved locally, ranked highest to lowest");
        subtitleLabel.setFont(Theme.uiFont(Font.PLAIN, 13));
        subtitleLabel.setForeground(Theme.TEXT_SECONDARY);

        titleGroup.add(titleLabel);
        titleGroup.add(Box.createVerticalStrut(2));
        titleGroup.add(subtitleLabel);

        JPanel topButtons = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 0));
        topButtons.setOpaque(false);

        RoundedButton homeButton = RoundedButton.ghost("Home");
        homeButton.addActionListener(e -> navigator.showHome());

        RoundedButton startTestButton = RoundedButton.primary("Start Test");
        startTestButton.addActionListener(e -> navigator.startTypingTest());

        topButtons.add(homeButton);
        topButtons.add(startTestButton);

        headerPanel.add(titleGroup, BorderLayout.WEST);
        headerPanel.add(topButtons, BorderLayout.EAST);

        // Main Card with Table / Empty State
        RoundedPanel tableCard = new RoundedPanel(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
        tableCard.setLayout(new BorderLayout(0, 8));
        tableCard.setBorder(BorderFactory.createEmptyBorder(16, 20, 16, 20));

        errorBanner = new JLabel("", SwingConstants.LEFT);
        errorBanner.setFont(Theme.uiFont(Font.PLAIN, 12));
        errorBanner.setForeground(Theme.ERROR_TEXT);
        errorBanner.setVisible(false);

        contentCards = new CardLayout();
        contentHolder = new JPanel(contentCards);
        contentHolder.setOpaque(false);

        String[] columns = { "Rank", "Player", "WPM", "Accuracy", "Errors", "Date" };
        tableModel = new DefaultTableModel(columns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        table = new JTable(tableModel);
        styleTable(table);

        JScrollPane scrollPane = new JScrollPane(table);
        scrollPane.setBorder(BorderFactory.createEmptyBorder());
        scrollPane.getViewport().setBackground(Theme.SURFACE);
        scrollPane.setOpaque(false);

        JPanel emptyState = createEmptyStatePanel();

        contentHolder.add(scrollPane, CARD_TABLE);
        contentHolder.add(emptyState, CARD_EMPTY);

        tableCard.add(errorBanner, BorderLayout.NORTH);
        tableCard.add(contentHolder, BorderLayout.CENTER);

        // Footer Bar
        JPanel footerPanel = new JPanel(new BorderLayout());
        footerPanel.setOpaque(false);

        countLabel = new JLabel("0 saved records");
        countLabel.setFont(Theme.uiFont(Font.PLAIN, 12));
        countLabel.setForeground(Theme.TEXT_SECONDARY);

        clearButton = RoundedButton.ghost("Clear Scores");
        clearButton.addActionListener(e -> handleClearScores());

        footerPanel.add(countLabel, BorderLayout.WEST);
        footerPanel.add(clearButton, BorderLayout.EAST);

        add(headerPanel, BorderLayout.NORTH);
        add(tableCard, BorderLayout.CENTER);
        add(footerPanel, BorderLayout.SOUTH);
    }

    private JPanel createEmptyStatePanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setOpaque(false);
        panel.setBorder(BorderFactory.createEmptyBorder(70, 24, 70, 24));

        JLabel title = new JLabel("No scores saved yet", SwingConstants.CENTER);
        title.setFont(Theme.uiFont(Font.BOLD, 18));
        title.setForeground(Theme.TEXT_PRIMARY);
        title.setAlignmentX(CENTER_ALIGNMENT);

        JLabel desc = new JLabel("Finish a typing test and save your name to claim the #1 spot.", SwingConstants.CENTER);
        desc.setFont(Theme.uiFont(Font.PLAIN, 14));
        desc.setForeground(Theme.TEXT_SECONDARY);
        desc.setAlignmentX(CENTER_ALIGNMENT);

        RoundedButton takeTestBtn = RoundedButton.secondary("Take a Typing Test");
        takeTestBtn.setPreferredSize(new Dimension(190, 44));
        takeTestBtn.setAlignmentX(CENTER_ALIGNMENT);
        takeTestBtn.addActionListener(e -> navigator.startTypingTest());

        panel.add(Box.createVerticalGlue());
        panel.add(title);
        panel.add(Box.createVerticalStrut(8));
        panel.add(desc);
        panel.add(Box.createVerticalStrut(22));
        panel.add(takeTestBtn);
        panel.add(Box.createVerticalGlue());
        return panel;
    }

    private void styleTable(JTable jTable) {
        jTable.setRowHeight(44);
        jTable.setShowGrid(false);
        jTable.setIntercellSpacing(new Dimension(0, 0));
        jTable.setFillsViewportHeight(true);
        jTable.setFocusable(false);
        jTable.setRowSelectionAllowed(false);
        jTable.setBackground(Theme.SURFACE);
        jTable.setFont(Theme.uiFont(Font.PLAIN, 14));

        JTableHeader header = jTable.getTableHeader();
        header.setReorderingAllowed(false);
        header.setResizingAllowed(true);
        header.setPreferredSize(new Dimension(100, 40));
        header.setDefaultRenderer(new HeaderRenderer());

        jTable.setDefaultRenderer(Object.class, new RowCellRenderer());

        jTable.getColumnModel().getColumn(0).setPreferredWidth(70);
        jTable.getColumnModel().getColumn(1).setPreferredWidth(210);
        jTable.getColumnModel().getColumn(2).setPreferredWidth(95);
        jTable.getColumnModel().getColumn(3).setPreferredWidth(105);
        jTable.getColumnModel().getColumn(4).setPreferredWidth(85);
        jTable.getColumnModel().getColumn(5).setPreferredWidth(135);
    }

    /**
     * Reloads leaderboard entries from disk and refreshes the display.
     */
    public void refreshData() {
        tableModel.setRowCount(0);
        errorBanner.setVisible(false);

        try {
            List<LeaderboardEntry> entries = leaderboardManager.loadEntries();
            int rank = 1;
            for (LeaderboardEntry entry : entries) {
                tableModel.addRow(new Object[] {
                        "#" + rank,
                        entry.getPlayerName(),
                        entry.getWpm() + " WPM",
                        String.format("%.1f%%", entry.getAccuracy()),
                        entry.getErrors(),
                        entry.getDateText()
                });
                rank++;
            }

            if (entries.isEmpty()) {
                contentCards.show(contentHolder, CARD_EMPTY);
                countLabel.setText("0 saved records");
                clearButton.setEnabled(false);
            } else {
                contentCards.show(contentHolder, CARD_TABLE);
                countLabel.setText(entries.size() == 1 ? "1 saved record" : entries.size() + " saved records");
                clearButton.setEnabled(true);
            }
        } catch (IOException ex) {
            contentCards.show(contentHolder, CARD_EMPTY);
            errorBanner.setText("Could not read leaderboard file: " + ex.getMessage());
            errorBanner.setVisible(true);
            countLabel.setText("Error loading records");
            clearButton.setEnabled(false);
        }
    }

    private void handleClearScores() {
        int choice = JOptionPane.showConfirmDialog(
                this,
                "Clear all saved leaderboard scores? This cannot be undone.",
                "Clear Leaderboard",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.WARNING_MESSAGE);
        if (choice != JOptionPane.YES_OPTION) {
            return;
        }
        try {
            leaderboardManager.clearEntries();
            refreshData();
        } catch (IOException ex) {
            JOptionPane.showMessageDialog(
                    this,
                    "Failed to clear leaderboard file: " + ex.getMessage(),
                    "File Error",
                    JOptionPane.ERROR_MESSAGE);
        }
    }

    private static class HeaderRenderer extends DefaultTableCellRenderer {
        HeaderRenderer() {
            setOpaque(true);
            setBackground(Theme.SURFACE_MUTED);
            setForeground(Theme.TEXT_MUTED);
            setFont(Theme.uiFont(Font.BOLD, 11));
            setBorder(BorderFactory.createCompoundBorder(
                    BorderFactory.createMatteBorder(0, 0, 1, 0, Theme.BORDER_SUBTLE),
                    BorderFactory.createEmptyBorder(0, 12, 0, 12)));
        }

        @Override
        public Component getTableCellRendererComponent(
                JTable table, Object value, boolean isSelected, boolean hasFocus, int row, int column) {
            super.getTableCellRendererComponent(table, value == null ? "" : value.toString().toUpperCase(),
                    isSelected, hasFocus, row, column);
            setHorizontalAlignment(column == 1 ? SwingConstants.LEFT : SwingConstants.CENTER);
            return this;
        }
    }

    private static class RowCellRenderer extends DefaultTableCellRenderer {
        private static final Color ALT_ROW = new Color(250, 249, 253);

        @Override
        public Component getTableCellRendererComponent(
                JTable table, Object value, boolean isSelected, boolean hasFocus, int row, int column) {
            super.getTableCellRendererComponent(table, value, false, false, row, column);

            setBackground(row % 2 == 0 ? Theme.SURFACE : ALT_ROW);
            setBorder(BorderFactory.createCompoundBorder(
                    BorderFactory.createMatteBorder(0, 0, 1, 0, new Color(242, 240, 247)),
                    BorderFactory.createEmptyBorder(0, 12, 0, 12)));

            setHorizontalAlignment(column == 1 ? SwingConstants.LEFT : SwingConstants.CENTER);

            if (column == 0) {
                setFont(Theme.monoFont(Font.BOLD, 13));
                setForeground(row < 3 ? Theme.ACCENT_PRIMARY : Theme.TEXT_SECONDARY);
            } else if (column == 1) {
                setFont(Theme.uiFont(Font.BOLD, 14));
                setForeground(Theme.TEXT_PRIMARY);
            } else if (column == 2) {
                setFont(Theme.monoFont(Font.BOLD, 14));
                setForeground(Theme.ACCENT_DARK_TEXT);
            } else if (column == 3) {
                setFont(Theme.monoFont(Font.PLAIN, 13));
                setForeground(Theme.CORRECT_TEXT);
            } else {
                setFont(Theme.uiFont(Font.PLAIN, 13));
                setForeground(Theme.TEXT_SECONDARY);
            }

            return this;
        }
    }
}
