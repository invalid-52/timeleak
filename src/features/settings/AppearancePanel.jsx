import { Modal } from '../../components/ui/Modal.jsx';
import { SUPPORTED_LOCALES } from '../../lib/format.js';

export function AppearancePanel({
  open,
  onClose,
  appearance,
  noSave,
  onChangeAppearance,
  onToggleNoSave,
  onResetScenario,
  onResetGoals,
  onResetAppearance,
  onResetAll,
  returnFocusRef,
}) {
  if (!open) return null;
  return (
    <Modal id="appearance-panel" labelledBy="appearance-title" onClose={onClose}>
      <div className="panel-header">
        <h3 id="appearance-title" className="panel-title">
          Appearance & Storage
        </h3>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close appearance panel"
          onClick={() => {
            onClose();
            returnFocusRef?.current?.focus();
          }}
        >
          ×
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div className="field-group">
          <label htmlFor="theme-select" className="field-label">
            Theme palette
          </label>
          <select
            id="theme-select"
            className="select-control"
            value={appearance.theme}
            onChange={(e) => onChangeAppearance({ theme: e.target.value })}
          >
            <option value="obsidian">Obsidian (Botanical dark)</option>
            <option value="paper">Paper (Ivory light)</option>
            <option value="midnight">Midnight (Cool navy)</option>
            <option value="monochrome">Monochrome (High contrast)</option>
            <option value="system">System preference</option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="accent-select" className="field-label">
            Safe accent preset
          </label>
          <select
            id="accent-select"
            className="select-control"
            value={appearance.accent}
            onChange={(e) => onChangeAppearance({ accent: e.target.value })}
          >
            <option value="default">Theme default</option>
            <option value="lime">Botanical lime / olive</option>
            <option value="cyan">Pale cyan / deep teal</option>
            <option value="amber">Warm amber</option>
          </select>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          <div className="field-group">
            <label htmlFor="density-select" className="field-label">
              Density
            </label>
            <select
              id="density-select"
              className="select-control"
              value={appearance.density}
              onChange={(e) => onChangeAppearance({ density: e.target.value })}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="motion-select" className="field-label">
              Motion
            </label>
            <select
              id="motion-select"
              className="select-control"
              value={appearance.motion}
              onChange={(e) => onChangeAppearance({ motion: e.target.value })}
            >
              <option value="system">System</option>
              <option value="reduced">Reduced</option>
              <option value="off">Off</option>
            </select>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          <div className="field-group">
            <label htmlFor="unit-format-select" className="field-label">
              Duration format
            </label>
            <select
              id="unit-format-select"
              className="select-control"
              value={appearance.unitFormat}
              onChange={(e) => onChangeAppearance({ unitFormat: e.target.value })}
            >
              <option value="hm">4h 00m</option>
              <option value="decimal">4.0h</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="locale-select" className="field-label">
              Number locale
            </label>
            <select
              id="locale-select"
              className="select-control"
              value={appearance.locale}
              onChange={(e) => onChangeAppearance({ locale: e.target.value })}
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="report-title-input" className="field-label">
            Custom report title
          </label>
          <input
            id="report-title-input"
            type="text"
            className="input-control"
            maxLength={60}
            value={appearance.reportTitle}
            onChange={(e) => onChangeAppearance({ reportTitle: e.target.value })}
          />
        </div>

        <div className="panel-raised">
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-2)',
              cursor: 'pointer',
              fontSize: '0.875rem',
            }}
          >
            <input
              type="checkbox"
              checked={noSave}
              onChange={(e) => onToggleNoSave(e.target.checked)}
              style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--signal)' }}
            />
            <span>
              <strong>Do not save on this device</strong>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  marginTop: 2,
                }}
              >
                Settings are stored only in your browser&apos;s localStorage. Enable this to clear
                saved data and keep everything in memory only.
              </span>
            </span>
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={onResetScenario}>
            Reset scenario
          </button>
          <button type="button" className="btn btn-sm" onClick={onResetGoals}>
            Reset goals
          </button>
          <button type="button" className="btn btn-sm" onClick={onResetAppearance}>
            Reset appearance
          </button>
          <button type="button" className="btn btn-sm" onClick={onResetAll}>
            Reset all data
          </button>
        </div>
      </div>
    </Modal>
  );
}
