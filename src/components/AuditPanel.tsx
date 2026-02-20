import type { ApiRequestAuditEntry } from '../types/graphql';
import { toHighlightedJson } from '../lib/jsonSyntax';
import { ClearIcon } from './Icons';
import { PressButton } from './PressButton';

interface AuditPanelProps {
  entries: ApiRequestAuditEntry[];
  onClear: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function AuditPanel({ entries, onClear, collapsed, onToggleCollapsed }: AuditPanelProps) {
  const latestEntry = entries[0];
  const httpTone = latestEntry?.success ? 'ok' : 'error';

  function toggleFromKeyboard(event: React.KeyboardEvent<HTMLElement>): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggleCollapsed();
    }
  }

  return (
    <section className="panel audit-panel">
      <div
        className="panel-header audit-header toggle-header"
        role="button"
        tabIndex={0}
        aria-expanded={!collapsed}
        onClick={onToggleCollapsed}
        onKeyDown={toggleFromKeyboard}
      >
        <div className="audit-inline">
          <h2>API request audit ({entries.length})</h2>
          {collapsed && (
            <div className="status-row header-status">
              {!latestEntry ? (
                <span className="pill">No requests yet</span>
              ) : (
                <>
                  <span className={`pill http-pill ${httpTone}`}>HTTP: {latestEntry.status ?? 'n/a'}</span>
                  <span className="pill">{latestEntry.operationName}</span>
                  <span className="pill">{latestEntry.durationMs} ms</span>
                  <span className="pill">{new Date(latestEntry.timestamp).toLocaleTimeString()}</span>
                </>
              )}
            </div>
          )}
        </div>
        <PressButton
          className="btn ghost icon-btn"
          type="button"
          onPress={onToggleCollapsed}
          stopPropagationOnPress
          title={collapsed ? 'Expand API audit panel' : 'Collapse API audit panel'}
          aria-label={collapsed ? 'Expand API audit panel' : 'Collapse API audit panel'}
        >
          <svg
            className={`chevron-icon ${collapsed ? 'collapsed' : 'expanded'}`}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M6 8L10 12L14 8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </PressButton>
      </div>

      {!collapsed && (
        <>
          <div className="audit-actions">
            <PressButton className="btn ghost" type="button" onPress={onClear} disabled={entries.length === 0}>
              <span className="btn-inline">
                <ClearIcon className="btn-icon" />
                Clear log
              </span>
            </PressButton>
          </div>

          {entries.length === 0 ? (
            <div className="empty-row">No API requests captured yet.</div>
          ) : (
            <div className="audit-list">
              {entries.map((entry) => (
                <details key={entry.id} className="audit-entry">
                  <summary>
                    <span className={`audit-status ${entry.success ? 'ok' : 'error'}`}>
                      {entry.success ? 'OK' : 'ERR'}
                    </span>
                    <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                    <span>{entry.operationName}</span>
                    <span>{entry.method}</span>
                    <span>{entry.status ?? 'n/a'}</span>
                    <span>{entry.durationMs} ms</span>
                  </summary>
                  <pre
                    className="json-syntax"
                    dangerouslySetInnerHTML={{
                      __html: toHighlightedJson({
                        kind: entry.kind,
                        method: entry.method,
                        operationName: entry.operationName,
                        endpoint: entry.endpoint,
                        requestUrl: entry.requestUrl,
                        proxied: entry.proxied,
                        requestParameters: entry.requestParameters,
                        requestHeaders: entry.requestHeaders,
                        status: entry.status,
                        statusText: entry.statusText,
                        durationMs: entry.durationMs,
                        success: entry.success,
                        query: entry.query,
                        variables: entry.variables,
                        errorName: entry.errorName,
                        errorMessage: entry.errorMessage,
                        responseBody: entry.responseBody,
                        timestamp: entry.timestamp,
                      }),
                    }}
                  />
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
