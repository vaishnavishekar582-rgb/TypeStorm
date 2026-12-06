package typestorm.ui.components;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.LayoutManager;
import java.awt.RenderingHints;
import java.awt.geom.RoundRectangle2D;
import javax.swing.JPanel;
import typestorm.util.Theme;

/**
 * Minimal rounded card container with anti-aliased edges and optional subtle border.
 */
public class RoundedPanel extends JPanel {

    private int cornerRadius;
    private Color fillColor;
    private Color borderColor;
    private int borderWidth = 1;

    public RoundedPanel() {
        this(Theme.CARD_RADIUS, Theme.SURFACE, Theme.BORDER_SUBTLE);
    }

    public RoundedPanel(int cornerRadius, Color fillColor, Color borderColor) {
        this.cornerRadius = cornerRadius;
        this.fillColor = fillColor;
        this.borderColor = borderColor;
        setOpaque(false);
    }

    public RoundedPanel(LayoutManager layout, int cornerRadius, Color fillColor, Color borderColor) {
        super(layout);
        this.cornerRadius = cornerRadius;
        this.fillColor = fillColor;
        this.borderColor = borderColor;
        setOpaque(false);
    }

    public void setFillColor(Color fillColor) {
        this.fillColor = fillColor;
        repaint();
    }

    public void setBorderColor(Color borderColor) {
        this.borderColor = borderColor;
        repaint();
    }

    public void setBorderWidth(int borderWidth) {
        this.borderWidth = Math.max(0, borderWidth);
        repaint();
    }

    @Override
    protected void paintComponent(Graphics g) {
        Graphics2D g2 = (Graphics2D) g.create();
        try {
            g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

            int width = getWidth();
            int height = getHeight();
            int arc = Math.min(cornerRadius, Math.min(width, height));

            if (fillColor != null) {
                g2.setColor(fillColor);
                g2.fill(new RoundRectangle2D.Float(0, 0, width - 1f, height - 1f, arc, arc));
            }

            if (borderColor != null && borderWidth > 0) {
                float offset = borderWidth / 2f;
                g2.setColor(borderColor);
                g2.setStroke(new BasicStroke(borderWidth));
                g2.draw(new RoundRectangle2D.Float(
                        offset,
                        offset,
                        width - 1f - borderWidth,
                        height - 1f - borderWidth,
                        arc,
                        arc));
            }
        } finally {
            g2.dispose();
        }
        super.paintComponent(g);
    }
}
