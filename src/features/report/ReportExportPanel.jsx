import { useRef, useState } from 'react';
import {
  buildCsvReport,
  buildJsonExport,
  buildPlainTextSummary,
  downloadTextFile,
  parseAndValidateJsonImport,
  renderReportPngDataUrl,
  sanitizeFilename,
} from '../../lib/export.js';

export function ReportExportPanel({
  state,
  metrics,
  comparison,
  horizonLabel,
  goalAvailableMinutes,
  onImportState,
}) {
  const [statusMessage, setStatusMessage] = useState('');
  const [preview, setPreview] = useState(null);
  const previewUrl =
    preview?.state === state &&
    preview.comparison === comparison &&
    preview.horizonLabel === horizonLabel
      ? preview.url
      : null;
  const fileInputRef = useRef(null);

  const fileStem = sanitizeFilename(state.appearance.reportTitle || 'timeleak-snapshot');

  const handleGeneratePreview = () => {
    const url = renderReportPngDataUrl({
      state,
      metrics,
      comparison,
      horizonLabel,
      goalAvailableMinutes,
    });
    if (url) {
      setPreview({ url, state, comparison, horizonLabel });
      setStatusMessage('Report image rendered locally.');
    } else {
      setStatusMessage('Could not render PNG in this browser.');
    }
  };

  const handleDownloadPng = () => {
    const url = renderReportPngDataUrl({
      state,
      metrics,
      comparison,
      horizonLabel,
      goalAvailableMinutes,
    });
    if (!url) {
      setStatusMessage('PNG export is unavailable in this environment.');
      return;
    }
    setPreview({ url, state, comparison, horizonLabel });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileStem}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatusMessage('Downloaded PNG report.');
  };

  const handleCopySummary = async () => {
    const text = buildPlainTextSummary({
      state,
      metrics,
      comparison,
      horizonLabel,
      goalAvailableMinutes,
    });
    if (navigator.share) {
      try {
        await navigator.share({ title: state.appearance.reportTitle || 'TIMELEAK', text });
        setStatusMessage('Shared summary.');
        return;
      } catch (error) {
        if (error.name === 'AbortError') {
          setStatusMessage('Sharing cancelled.');
          return;
        }
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        setStatusMessage('Plain-text summary copied to clipboard.');
        return;
      } catch {
        // Fallback below
      }
    }
    downloadTextFile(`${fileStem}-summary.txt`, text);
    setStatusMessage('Downloaded plain-text summary.');
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvReport({ state, metrics, comparison, goalAvailableMinutes });
    downloadTextFile(`${fileStem}.csv`, csv, 'text/csv;charset=utf-8');
    setStatusMessage('Downloaded CSV report.');
  };

  const handleDownloadJson = () => {
    const json = buildJsonExport(state, metrics, comparison);
    downloadTextFile(`${fileStem}.json`, json, 'application/json;charset=utf-8');
    setStatusMessage('Downloaded JSON configuration.');
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 200000) {
        setStatusMessage('Choose a configuration under 200 KB.');
        e.target.value = '';
        return;
      }
      const text = await file.text();
      const result = parseAndValidateJsonImport(text);
      if (!result.ok) {
        setStatusMessage(result.error);
      } else {
        onImportState(result.state);
        setStatusMessage('Imported configuration successfully.');
      }
    } catch {
      setStatusMessage('Failed to read selected file.');
    }
    e.target.value = '';
  };

  return (
    <div className="panel" aria-labelledby="export-title">
      <div className="panel-header">
        <div>
          <h3 id="export-title" className="panel-title">
            Local Report & Data Export
          </h3>
          <p className="panel-subtitle">
            All exports are generated directly in your browser. Nothing is uploaded.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadPng}>
          Download PNG report
        </button>
        <button type="button" className="btn btn-sm" onClick={handleGeneratePreview}>
          Preview PNG
        </button>
        <button type="button" className="btn btn-sm" onClick={handleCopySummary}>
          Share / Copy summary
        </button>
        <button type="button" className="btn btn-sm" onClick={handleDownloadCsv}>
          Export CSV
        </button>
        <button type="button" className="btn btn-sm" onClick={handleDownloadJson}>
          Export JSON
        </button>
        <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Import TIMELEAK JSON file"
          onChange={handleImportJson}
        />
      </div>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          style={{ margin: '12px 0 0', fontSize: '0.875rem', color: 'var(--signal)' }}
        >
          {statusMessage}
        </p>
      )}

      {previewUrl && (
        <div style={{ marginTop: 'var(--space-4)' }}>
          <img
            src={previewUrl}
            alt="Generated TIMELEAK report preview"
            style={{
              width: '100%',
              maxWidth: 640,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
            }}
          />
        </div>
      )}
    </div>
  );
}
