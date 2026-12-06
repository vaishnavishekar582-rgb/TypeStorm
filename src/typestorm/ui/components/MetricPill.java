package typestorm.ui.components;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import javax.swing.BorderFactory;
import javax.swing.JLabel;
import javax.swing.SwingConstants;
import typestorm.util.Theme;

/**
 * Compact rounded pill displaying a live metric (e.g. Time, WPM, Accuracy).
 */
public class MetricPill extends RoundedPanel {

    private final JLabel titleLabel;
    private final JLabel valueLabel;

    public MetricPill(String title, String initialValue) {
        this(title, initialValue, Theme.SURFACE, Theme.BORDER_SUBTLE, Theme.TEXT_PRIMARY);
    }

    public MetricPill(String title, String initialValue, Color bg, Color border, Color valueColor) {
        super(new BorderLayout(0, 2), 14, bg, border);
        setBorder(BorderFactory.createEmptyBorder(8, 16, 8, 16));

        titleLabel = new JLabel(title.toUpperCase(), SwingConstants.CENTER);
        titleLabel.setFont(Theme.uiFont(Font.BOLD, 10));
        titleLabel.setForeground(Theme.TEXT_MUTED);

        valueLabel = new JLabel(initialValue, SwingConstants.CENTER);
        valueLabel.setFont(Theme.monoFont(Font.BOLD, 17));
        valueLabel.setForeground(valueColor);

        add(titleLabel, BorderLayout.NORTH);
        add(valueLabel, BorderLayout.CENTER);
    }

    public void setValue(String value) {
        valueLabel.setText(value);
    }

    public void setValueColor(Color color) {
        valueLabel.setForeground(color);
    }
}
