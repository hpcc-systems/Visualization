# Accessibility

Accessibility support varies by visualization, and not every component has been
audited. Some charts and graph visualizations provide opt-in keyboard interaction
and screen-reader labels.

## Keyboard and screen-reader support

For supported charts and graph visualizations, enable `tabNavigation` to make
interactive data marks or graph vertices keyboard-focusable. Use Tab to move
between them, then press Space or Enter to activate or select the focused item.
Graph vertices also support Ctrl (Windows/Linux) or Command (macOS) with Space
or Enter to add or remove a vertex from the selection.

Focusable marks and vertices expose an accessible name based on their data
through ARIA labels. The amount and detail of information available depends on
the visualization and its data.

This describes current component behavior; it is not a claim of complete
keyboard or screen-reader support or conformance with an accessibility
standard.

## Report an accessibility barrier

[Open an issue](https://github.com/hpcc-systems/Visualization/issues/new) to
report an accessibility barrier or suggest an improvement.
