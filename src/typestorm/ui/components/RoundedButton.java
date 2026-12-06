package typestorm.ui.components;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Cursor;
import java.awt.Dimension;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.geom.RoundRectangle2D;
import javax.swing.JButton;
import typestorm.util.Theme;

/**
 * Clean, rounded button supporting Primary (pastel purple), Secondary (soft lavender),
 * and Ghost (minimal outline) visual styles.
 */
public class RoundedButton extends JButton {

    public enum Style {
        PRIMARY,
        SECONDARY,
        GHOST
    }

    private final Style buttonStyle;
    private int cornerRadius = Theme.BUTTON_RADIUS;
    private boolean hovered = false;
    private boolean pressed = false;

    public RoundedButton(String text, Style buttonStyle) {
        super(text);
        this.buttonStyle = buttonStyle;

        setFocusPainted(false);
        setBorderPainted(false);
        setContentAreaFilled(false);
        setOpaque(false);
        setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        setFont(Theme.uiFont(java.awt.Font.BOLD, 14));

        applyStyleTextColors();
        installHoverListeners();
    }

    public static RoundedButton primary(String text) {
        return new RoundedButton(text, Style.PRIMARY);
    }

    public static RoundedButton secondary(String text) {
        return new RoundedButton(text, Style.SECONDARY);
    }

    public static RoundedButton ghost(String text) {
        return new RoundedButton(text, Style.GHOST);
    }

    public void setCornerRadius(int cornerRadius) {
        this.cornerRadius = cornerRadius;
        repaint();
    }

    private void applyStyleTextColors() {
        switch (buttonStyle) {
            case PRIMARY:
                setForeground(Color.WHITE);
                break;
            case SECONDARY:
                setForeground(Theme.ACCENT_DARK_TEXT);
                break;
            case GHOST:
                setForeground(Theme.TEXT_SECONDARY);
                break;
        }
    }

    private void installHoverListeners() {
        addMouseListener(new MouseAdapter() {
            @Override
            public void mouseEntered(MouseEvent e) {
                if (isEnabled()) {
                    hovered = true;
                    repaint();
                }
            }

            @Override
            public void mouseExited(MouseEvent e) {
                hovered = false;
                pressed = false;
                repaint();
            }

            @Override
            public void mousePressed(MouseEvent e) {
                if (isEnabled()) {
                    pressed = true;
                    repaint();
                }
            }

            @Override
            public void mouseReleased(MouseEvent e) {
                pressed = false;
                repaint();
            }
        });
    }

    @Override
    public Dimension getPreferredSize() {
        Dimension base = super.getPreferredSize();
        int minWidth = (buttonStyle == Style.GHOST) ? 92 : 140;
        int minHeight = (buttonStyle == Style.GHOST) ? 38 : 44;
        return new Dimension(Math.max(base.width + 28, minWidth), Math.max(base.height + 16, minHeight));
    }

    @Override
    protected void paintComponent(Graphics g) {
        Graphics2D g2 = (Graphics2D) g.create();
        try {
            g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g2.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);

            int width = getWidth();
            int height = getHeight();
            int arc = Math.min(cornerRadius, Math.min(width, height));

            Color bg = resolveBackground();
            Color border = resolveBorder();
            Color fg = isEnabled() ? getForeground() : Theme.TEXT_MUTED;

            if (bg != null) {
                g2.setColor(bg);
                g2.fill(new RoundRectangle2D.Float(0, 0, width - 1f, height - 1f, arc, arc));
            }
            if (border != null) {
                g2.setColor(border);
                g2.setStroke(new BasicStroke(1f));
                g2.draw(new RoundRectangle2D.Float(0.5f, 0.5f, width - 2f, height - 2f, arc, arc));
            }

            g2.setFont(getFont());
            g2.setColor(fg);
            FontMetrics fm = g2.getFontMetrics();
            String text = getText();
            if (text != null) {
                int textX = (width - fm.stringWidth(text)) / 2;
                int textY = (height - fm.getHeight()) / 2 + fm.getAscent();
                g2.drawString(text, textX, textY);
            }
        } finally {
            g2.dispose();
        }
    }

    private Color resolveBackground() {
        if (!isEnabled()) {
            return Theme.SURFACE_MUTED;
        }
        switch (buttonStyle) {
            case PRIMARY:
                if (pressed) return Theme.ACCENT_PRESSED;
                if (hovered) return Theme.ACCENT_HOVER;
                return Theme.ACCENT_PRIMARY;
            case SECONDARY:
                if (pressed) return Theme.LAVENDER_BORDER;
                if (hovered) return Theme.LAVENDER_HOVER;
                return Theme.LAVENDER_SOFT;
            case GHOST:
                if (pressed) return Theme.LAVENDER_SOFT;
                if (hovered) return Theme.SURFACE_MUTED;
                return Theme.SURFACE;
            default:
                return Theme.ACCENT_PRIMARY;
        }
    }

    private Color resolveBorder() {
        if (!isEnabled()) {
            return Theme.BORDER_SUBTLE;
        }
        switch (buttonStyle) {
            case PRIMARY:
                return null;
            case SECONDARY:
                return Theme.LAVENDER_BORDER;
            case GHOST:
                return Theme.BORDER_SUBTLE;
            default:
                return null;
        }
    }
}
