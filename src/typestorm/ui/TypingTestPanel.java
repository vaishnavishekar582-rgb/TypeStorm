package typestorm.ui;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.awt.geom.RoundRectangle2D;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JComponent;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.JTextPane;
import javax.swing.SwingUtilities;
import javax.swing.Timer;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.text.AbstractDocument;
import javax.swing.text.AttributeSet;
import javax.swing.text.BadLocationException;
import javax.swing.text.DocumentFilter;
import javax.swing.text.SimpleAttributeSet;
import javax.swing.text.StyleConstants;
import javax.swing.text.StyledDocument;
import typestorm.model.SentenceProvider;
import typestorm.model.TypingSession;
import typestorm.ui.components.MetricPill;
import typestorm.ui.components.RoundedButton;
import typestorm.ui.components.RoundedPanel;
import typestorm.ui.components.RoundedTextField;
import typestorm.util.Theme;

/**
 * Typing test screen with random sentence display, live character highlighting,
 * 60-second countdown timer, live WPM, and live accuracy percentage.
 */
public class TypingTestPanel extends JPanel {

    private final ScreenNavigator navigator;

    private final MetricPill timePill;
    private final MetricPill wpmPill;
    private final MetricPill accuracyPill;
    private final ProgressBar progressBar;

    private final JLabel promptHeaderLabel;
    private final JLabel errorsLabel;
    private final JTextPane promptPane;

    private final RoundedPanel inputCard;
    private final JLabel inputStatusLabel;
    private final PlaceholderTextArea inputArea;
    private final RoundedTextField playerNameField;
    private final RoundedButton submitButton;

    private final SimpleAttributeSet untypedAttr;
    private final SimpleAttributeSet correctAttr;
    private final SimpleAttributeSet errorAttr;
    private final SimpleAttributeSet cursorAttr;

    private Timer countdownTimer;
    private TypingSession session;
    private String lastSentence = null;
    private boolean updatingInputProgrammatically = false;

    public TypingTestPanel(ScreenNavigator navigator) {
        this.navigator = navigator;

        setLayout(new BorderLayout(0, 16));
        setBackground(Theme.BACKGROUND);
        setBorder(BorderFactory.createEmptyBorder(24, 40, 26, 40));

        // Character styles for sentence highlighting
        untypedAttr = new SimpleAttributeSet();
        StyleConstants.setForeground(untypedAttr, Theme.TEXT_MUTED);
        StyleConstants.setBackground(untypedAttr, Theme.SURFACE);
        StyleConstants.setUnderline(untypedAttr, false);

        correctAttr = new SimpleAttributeSet();
        StyleConstants.setForeground(correctAttr, Theme.CORRECT_TEXT);
        StyleConstants.setBackground(correctAttr, Theme.CORRECT_BG);
        StyleConstants.setUnderline(correctAttr, false);

        errorAttr = new SimpleAttributeSet();
        StyleConstants.setForeground(errorAttr, Theme.ERROR_TEXT);
        StyleConstants.setBackground(errorAttr, Theme.ERROR_BG);
        StyleConstants.setUnderline(errorAttr, false);

        cursorAttr = new SimpleAttributeSet();
        StyleConstants.setForeground(cursorAttr, Theme.ACCENT_DARK_TEXT);
        StyleConstants.setBackground(cursorAttr, Theme.LAVENDER_SOFT);
        StyleConstants.setUnderline(cursorAttr, true);

        // Top Navigation & Live Metrics Bar
        JPanel topBar = new JPanel(new BorderLayout(16, 0));
        topBar.setOpaque(false);

        JPanel navButtons = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 0));
        navButtons.setOpaque(false);

        RoundedButton homeButton = RoundedButton.ghost("Home");
        homeButton.addActionListener(e -> {
            stopTimer();
            navigator.showHome();
        });

        RoundedButton newSentenceButton = RoundedButton.secondary("New Sentence");
        newSentenceButton.addActionListener(e -> startNewSession());

        navButtons.add(homeButton);
        navButtons.add(newSentenceButton);

        JPanel metricsRow = new JPanel(new FlowLayout(FlowLayout.RIGHT, 12, 0));
        metricsRow.setOpaque(false);

        timePill = new MetricPill("Time", "60s", Theme.LAVENDER_SOFT, Theme.LAVENDER_BORDER, Theme.ACCENT_DARK_TEXT);
        wpmPill = new MetricPill("WPM", "0");
        accuracyPill = new MetricPill("Accuracy", "100%");

        metricsRow.add(timePill);
        metricsRow.add(wpmPill);
        metricsRow.add(accuracyPill);

        topBar.add(navButtons, BorderLayout.WEST);
        topBar.add(metricsRow, BorderLayout.EAST);

        // Center Workspace
        JPanel centerStack = new JPanel();
        centerStack.setLayout(new BoxLayout(centerStack, BoxLayout.Y_AXIS));
        centerStack.setOpaque(false);

        progressBar = new ProgressBar();
        progressBar.setAlignmentX(LEFT_ALIGNMENT);

        // Prompt Sentence Card
        RoundedPanel promptCard = new RoundedPanel(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
        promptCard.setLayout(new BorderLayout(0, 14));
        promptCard.setBorder(BorderFactory.createEmptyBorder(24, 28, 26, 28));
        promptCard.setAlignmentX(LEFT_ALIGNMENT);

        JPanel promptHeaderRow = new JPanel(new BorderLayout());
        promptHeaderRow.setOpaque(false);

        promptHeaderLabel = new JLabel("SENTENCE TO TYPE");
        promptHeaderLabel.setFont(Theme.uiFont(Font.BOLD, 11));
        promptHeaderLabel.setForeground(Theme.TEXT_MUTED);

        errorsLabel = new JLabel("0 errors");
        errorsLabel.setFont(Theme.uiFont(Font.BOLD, 12));
        errorsLabel.setForeground(Theme.TEXT_SECONDARY);

        promptHeaderRow.add(promptHeaderLabel, BorderLayout.WEST);
        promptHeaderRow.add(errorsLabel, BorderLayout.EAST);

        promptPane = new JTextPane();
        promptPane.setEditable(false);
        promptPane.setFocusable(false);
        promptPane.setOpaque(false);
        promptPane.setFont(Theme.monoFont(Font.PLAIN, 20));
        promptPane.setForeground(Theme.TEXT_MUTED);
        promptPane.setBorder(BorderFactory.createEmptyBorder(2, 0, 2, 0));

        SimpleAttributeSet paragraphDefaults = new SimpleAttributeSet();
        StyleConstants.setLineSpacing(paragraphDefaults, 0.42f);
        promptPane.getStyledDocument().setParagraphAttributes(0, 0, paragraphDefaults, false);

        JScrollPane promptScroll = new JScrollPane(promptPane);
        promptScroll.setBorder(null);
        promptScroll.setOpaque(false);
        promptScroll.getViewport().setOpaque(false);
        promptScroll.setHorizontalScrollBarPolicy(JScrollPane.HORIZONTAL_SCROLLBAR_NEVER);
        promptScroll.setVerticalScrollBarPolicy(JScrollPane.VERTICAL_SCROLLBAR_AS_NEEDED);
        promptScroll.setPreferredSize(new Dimension(760, 140));

        promptCard.add(promptHeaderRow, BorderLayout.NORTH);
        promptCard.add(promptScroll, BorderLayout.CENTER);

        // Typing Input Card
        inputCard = new RoundedPanel(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
        inputCard.setLayout(new BorderLayout(0, 10));
        inputCard.setBorder(BorderFactory.createEmptyBorder(20, 28, 22, 28));
        inputCard.setAlignmentX(LEFT_ALIGNMENT);

        inputStatusLabel = new JLabel("Start typing below to begin the 60-second timer");
        inputStatusLabel.setFont(Theme.uiFont(Font.PLAIN, 12));
        inputStatusLabel.setForeground(Theme.TEXT_SECONDARY);

        inputArea = new PlaceholderTextArea("Type the sentence here...");
        inputArea.setFont(Theme.monoFont(Font.PLAIN, 18));
        inputArea.setForeground(Theme.TEXT_PRIMARY);
        inputArea.setCaretColor(Theme.ACCENT_PRIMARY);
        inputArea.setOpaque(false);
        inputArea.setLineWrap(true);
        inputArea.setWrapStyleWord(true);
        inputArea.setBorder(BorderFactory.createEmptyBorder(4, 0, 4, 0));

        installInputListeners();

        JScrollPane inputScroll = new JScrollPane(inputArea);
        inputScroll.setBorder(null);
        inputScroll.setOpaque(false);
        inputScroll.getViewport().setOpaque(false);
        inputScroll.setHorizontalScrollBarPolicy(JScrollPane.HORIZONTAL_SCROLLBAR_NEVER);
        inputScroll.setVerticalScrollBarPolicy(JScrollPane.VERTICAL_SCROLLBAR_AS_NEEDED);
        inputScroll.setPreferredSize(new Dimension(760, 102));

        inputCard.add(inputStatusLabel, BorderLayout.NORTH);
        inputCard.add(inputScroll, BorderLayout.CENTER);

        centerStack.add(progressBar);
        centerStack.add(Box.createVerticalStrut(14));
        centerStack.add(promptCard);
        centerStack.add(Box.createVerticalStrut(16));
        centerStack.add(inputCard);

        // Bottom Submit Bar
        JPanel bottomBar = new JPanel(new BorderLayout(16, 0));
        bottomBar.setOpaque(false);

        JLabel submitHintLabel = new JLabel("Enter your name (optional) and click Submit anytime to finish & store your speed");
        submitHintLabel.setFont(Theme.uiFont(Font.PLAIN, 12));
        submitHintLabel.setForeground(Theme.TEXT_SECONDARY);

        JPanel submitActions = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 0));
        submitActions.setOpaque(false);

        playerNameField = new RoundedTextField("Player name (optional)");
        playerNameField.setPreferredSize(new Dimension(210, 42));

        submitButton = RoundedButton.primary("Submit");
        submitButton.setPreferredSize(new Dimension(136, 42));
        submitButton.setEnabled(false);
        submitButton.addActionListener(e -> submitCurrentTest());

        submitActions.add(playerNameField);
        submitActions.add(submitButton);

        bottomBar.add(submitHintLabel, BorderLayout.WEST);
        bottomBar.add(submitActions, BorderLayout.EAST);

        add(topBar, BorderLayout.NORTH);
        add(centerStack, BorderLayout.CENTER);
        add(bottomBar, BorderLayout.SOUTH);

        initTimer();
    }

    private void initTimer() {
        countdownTimer = new Timer(100, e -> onTimerTick());
    }

    /**
     * Initializes a fresh 60-second typing session with a new random sentence.
     */
    public void startNewSession() {
        stopTimer();
        String sentence = SentenceProvider.getRandomSentence(lastSentence);
        lastSentence = sentence;
        session = new TypingSession(sentence);

        updatingInputProgrammatically = true;
        try {
            inputArea.setText("");
            inputArea.setEnabled(true);
            playerNameField.setText("");
            submitButton.setEnabled(false);
        } finally {
            updatingInputProgrammatically = false;
        }

        StyledDocument doc = promptPane.getStyledDocument();
        try {
            doc.remove(0, doc.getLength());
            doc.insertString(0, sentence, untypedAttr);
            SimpleAttributeSet paragraphDefaults = new SimpleAttributeSet();
            StyleConstants.setLineSpacing(paragraphDefaults, 0.42f);
            doc.setParagraphAttributes(0, doc.getLength(), paragraphDefaults, false);
        } catch (BadLocationException ignored) {
        }

        timePill.setValue("60s");
        timePill.setValueColor(Theme.ACCENT_DARK_TEXT);
        timePill.setFillColor(Theme.LAVENDER_SOFT);
        wpmPill.setValue("0");
        accuracyPill.setValue("100%");
        errorsLabel.setText("0 errors");
        errorsLabel.setForeground(Theme.TEXT_SECONDARY);
        inputStatusLabel.setText("Start typing below to begin the 60-second timer");
        progressBar.setProgress(0.0);

        refreshPromptHighlights();

        SwingUtilities.invokeLater(() -> inputArea.requestFocusInWindow());
    }

    public void stopTimer() {
        if (countdownTimer != null && countdownTimer.isRunning()) {
            countdownTimer.stop();
        }
    }

    private void installInputListeners() {
        inputArea.addFocusListener(new FocusAdapter() {
            @Override
            public void focusGained(FocusEvent e) {
                inputCard.setBorderColor(Theme.ACCENT_PRIMARY);
                inputCard.setBorderWidth(2);
            }

            @Override
            public void focusLost(FocusEvent e) {
                inputCard.setBorderColor(Theme.BORDER_SUBTLE);
                inputCard.setBorderWidth(1);
            }
        });

        ((AbstractDocument) inputArea.getDocument()).setDocumentFilter(new DocumentFilter() {
            @Override
            public void insertString(FilterBypass fb, int offset, String string, AttributeSet attr)
                    throws BadLocationException {
                if (updatingInputProgrammatically) {
                    super.insertString(fb, offset, string, attr);
                    return;
                }
                if (session == null || session.isFinished() || string == null) {
                    return;
                }
                String cleaned = stripLineBreaks(string);
                if (cleaned.isEmpty()) {
                    return;
                }
                int available = session.getTargetSentence().length() - fb.getDocument().getLength();
                if (available <= 0) {
                    return;
                }
                if (cleaned.length() > available) {
                    cleaned = cleaned.substring(0, available);
                }
                super.insertString(fb, offset, cleaned, attr);
            }

            @Override
            public void replace(FilterBypass fb, int offset, int length, String text, AttributeSet attrs)
                    throws BadLocationException {
                if (updatingInputProgrammatically) {
                    super.replace(fb, offset, length, text, attrs);
                    return;
                }
                if (session == null || session.isFinished()) {
                    return;
                }
                String cleaned = (text == null) ? "" : stripLineBreaks(text);
                int currentLen = fb.getDocument().getLength();
                int newLenWithoutLimit = currentLen - length + cleaned.length();
                int maxLen = session.getTargetSentence().length();
                if (newLenWithoutLimit > maxLen) {
                    int allowedInsert = Math.max(0, maxLen - (currentLen - length));
                    cleaned = cleaned.substring(0, Math.min(cleaned.length(), allowedInsert));
                }
                super.replace(fb, offset, length, cleaned, attrs);
            }

            private String stripLineBreaks(String s) {
                return s.replace("\r", "").replace("\n", "");
            }
        });

        inputArea.getDocument().addDocumentListener(new DocumentListener() {
            @Override
            public void insertUpdate(DocumentEvent e) {
                handleInputChange();
            }

            @Override
            public void removeUpdate(DocumentEvent e) {
                handleInputChange();
            }

            @Override
            public void changedUpdate(DocumentEvent e) {
                handleInputChange();
            }
        });
    }

    private void handleInputChange() {
        if (updatingInputProgrammatically || session == null || session.isFinished()) {
            return;
        }
        String typed = inputArea.getText();
        session.updateInput(typed);

        if (session.isStarted() && !countdownTimer.isRunning() && !session.isFinished()) {
            countdownTimer.start();
            inputStatusLabel.setText("Timer running — keep your rhythm");
        }
        submitButton.setEnabled(session.isStarted() && !session.isFinished());

        refreshPromptHighlights();
        refreshMetrics();

        if (session.isFinished()) {
            finishSessionAndShowResults();
        }
    }

    private void onTimerTick() {
        if (session == null || session.isFinished()) {
            stopTimer();
            return;
        }
        refreshMetrics();
        if (session.isTimeUp()) {
            session.finish();
            finishSessionAndShowResults();
        }
    }

    private void submitCurrentTest() {
        if (session == null || session.isFinished() || !session.isStarted()) {
            return;
        }
        session.submitEarly();
        finishSessionAndShowResults();
    }

    private void finishSessionAndShowResults() {
        stopTimer();
        inputArea.setEnabled(false);
        submitButton.setEnabled(false);
        refreshMetrics();
        TypingSession completedSession = session;
        String enteredName = playerNameField.getText();
        SwingUtilities.invokeLater(() -> navigator.showResults(completedSession, enteredName));
    }

    private void refreshPromptHighlights() {
        if (session == null) {
            return;
        }
        String target = session.getTargetSentence();
        String typed = session.getTypedText();
        StyledDocument doc = promptPane.getStyledDocument();

        int typedLen = Math.min(typed.length(), target.length());
        for (int i = 0; i < target.length(); i++) {
            AttributeSet style;
            if (i < typedLen) {
                style = (typed.charAt(i) == target.charAt(i)) ? correctAttr : errorAttr;
            } else if (i == typedLen) {
                style = cursorAttr;
            } else {
                style = untypedAttr;
            }
            doc.setCharacterAttributes(i, 1, style, true);
        }
    }

    private void refreshMetrics() {
        if (session == null) {
            return;
        }
        int remaining = session.getRemainingSeconds();
        timePill.setValue(remaining + "s");
        if (remaining <= 10 && session.isStarted()) {
            timePill.setFillColor(Theme.ERROR_BG);
            timePill.setValueColor(Theme.ERROR_TEXT);
        } else {
            timePill.setFillColor(Theme.LAVENDER_SOFT);
            timePill.setValueColor(Theme.ACCENT_DARK_TEXT);
        }

        wpmPill.setValue(String.valueOf(session.getWpm()));
        accuracyPill.setValue(String.format("%.0f%%", session.getAccuracyPercentage()));

        int errors = session.getTotalErrors();
        errorsLabel.setText(errors == 1 ? "1 error" : errors + " errors");
        errorsLabel.setForeground(errors > 0 ? Theme.ERROR_TEXT : Theme.TEXT_SECONDARY);

        progressBar.setProgress(session.getProgressFraction());
    }

    /**
     * Minimal rounded horizontal progress bar.
     */
    private static class ProgressBar extends JComponent {
        private double progress = 0.0;

        ProgressBar() {
            setPreferredSize(new Dimension(100, 6));
            setMaximumSize(new Dimension(Integer.MAX_VALUE, 6));
        }

        void setProgress(double progress) {
            this.progress = Math.max(0.0, Math.min(1.0, progress));
            repaint();
        }

        @Override
        protected void paintComponent(Graphics g) {
            Graphics2D g2 = (Graphics2D) g.create();
            try {
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                int w = getWidth();
                int h = getHeight();
                g2.setColor(Theme.BORDER_SUBTLE);
                g2.fill(new RoundRectangle2D.Float(0, 0, w, h, h, h));

                int fillWidth = (int) Math.round(w * progress);
                if (fillWidth > 0) {
                    g2.setColor(Theme.ACCENT_PRIMARY);
                    g2.fill(new RoundRectangle2D.Float(0, 0, Math.max(fillWidth, h), h, h, h));
                }
            } finally {
                g2.dispose();
            }
        }
    }

    /**
     * JTextArea with a subtle placeholder hint when empty.
     */
    private static class PlaceholderTextArea extends JTextArea {
        private final String placeholder;

        PlaceholderTextArea(String placeholder) {
            this.placeholder = placeholder;
        }

        @Override
        protected void paintComponent(Graphics g) {
            super.paintComponent(g);
            if (getText().isEmpty()) {
                Graphics2D g2 = (Graphics2D) g.create();
                try {
                    g2.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
                    g2.setFont(getFont());
                    g2.setColor(Theme.TEXT_MUTED);
                    int y = getInsets().top + g2.getFontMetrics().getAscent();
                    g2.drawString(placeholder, getInsets().left, y);
                } finally {
                    g2.dispose();
                }
            }
        }
    }
}
