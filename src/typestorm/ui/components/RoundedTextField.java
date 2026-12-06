package typestorm.ui.components;

import java.awt.BasicStroke;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.Insets;
import java.awt.RenderingHints;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.awt.geom.RoundRectangle2D;
import javax.swing.BorderFactory;
import javax.swing.JTextField;
import typestorm.util.Theme;

/**
 * Rounded text field with placeholder support and soft lavender focus highlight.
 */
public class RoundedTextField extends JTextField {

    private String placeholder = "";
    private boolean focused = false;

    public RoundedTextField(String placeholder) {
        this.placeholder = (placeholder == null) ? "" : placeholder;
        setOpaque(false);
        setFont(Theme.uiFont(java.awt.Font.PLAIN, 14));
        setForeground(Theme.TEXT_PRIMARY);
        setCaretColor(Theme.ACCENT_PRIMARY);
        setBorder(BorderFactory.createEmptyBorder(10, 14, 10, 14));
        setPreferredSize(new Dimension(240, 44));

        addFocusListener(new FocusAdapter() {
            @Override
            public void focusGained(FocusEvent e) {
                focused = true;
                repaint();
            }

            @Override
            public void focusLost(FocusEvent e) {
                focused = false;
                repaint();
            }
        });
    }

    @Override
    protected void paintComponent(Graphics g) {
        Graphics2D g2 = (Graphics2D) g.create();
        try {
            g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            int width = getWidth();
            int height = getHeight();
            int arc = Theme.INPUT_RADIUS;

            g2.setColor(Theme.SURFACE);
            g2.fill(new RoundRectangle2D.Float(0, 0, width - 1f, height - 1f, arc, arc));
        } finally {
            g2.dispose();
        }

        super.paintComponent(g);

        if (getText().isEmpty() && !placeholder.isEmpty()) {
            Graphics2D placeholderG2 = (Graphics2D) g.create();
            try {
                placeholderG2.setRenderingHint(
                        RenderingHints.KEY_TEXT_ANTIALIASING,
                        RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
                placeholderG2.setFont(getFont());
                placeholderG2.setColor(Theme.TEXT_MUTED);
                Insets insets = getInsets();
                int y = (getHeight() - placeholderG2.getFontMetrics().getHeight()) / 2
                        + placeholderG2.getFontMetrics().getAscent();
                placeholderG2.drawString(placeholder, insets.left, y);
            } finally {
                placeholderG2.dispose();
            }
        }
    }

    @Override
    protected void paintBorder(Graphics g) {
        Graphics2D g2 = (Graphics2D) g.create();
        try {
            g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            int width = getWidth();
            int height = getHeight();
            int arc = Theme.INPUT_RADIUS;

            g2.setColor(focused ? Theme.ACCENT_PRIMARY : Theme.BORDER_SUBTLE);
            g2.setStroke(new BasicStroke(focused ? 1.8f : 1.0f));
            g2.draw(new RoundRectangle2D.Float(1f, 1f, width - 2.5f, height - 2.5f, arc, arc));
        } finally {
            g2.dispose();
        }
    }
}
