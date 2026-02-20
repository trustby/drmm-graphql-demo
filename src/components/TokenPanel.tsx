import { RefreshIcon, ResetIcon, SaveIcon } from './Icons';
import { PressButton } from './PressButton';

interface TokenPanelProps {
  endpoint: string;
  token: string;
  tokenStatus: string;
  lastKeepAliveAt: string;
  sessionTimeLeft: string;
  loading: boolean;
  authValid: boolean;
  tokenDirty: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onEndpointChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onSaveAuth: () => void;
  onKeepAlive: () => Promise<void>;
  onResetAuth: () => void;
}

export function TokenPanel({
  endpoint,
  token,
  tokenStatus,
  lastKeepAliveAt,
  sessionTimeLeft,
  loading,
  authValid,
  tokenDirty,
  collapsed,
  onToggleCollapsed,
  onEndpointChange,
  onTokenChange,
  onSaveAuth,
  onKeepAlive,
  onResetAuth,
}: TokenPanelProps) {
  const showSave = tokenDirty || tokenStatus === 'Not validated';
  const actionText = loading ? (showSave ? 'Saving...' : 'Refreshing...') : showSave ? 'Save' : 'Refresh';
  const highlightStatus = tokenStatus === 'Saved' || authValid;

  function toggleFromKeyboard(event: React.KeyboardEvent<HTMLElement>): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggleCollapsed();
    }
  }

  return (
    <section className="panel auth-panel">
      <div
        className="panel-header auth-header toggle-header"
        role="button"
        tabIndex={0}
        aria-expanded={!collapsed}
        onClick={onToggleCollapsed}
        onKeyDown={toggleFromKeyboard}
      >
        <div className="auth-inline">
          <h2>API authentication</h2>
          <div className="status-row header-status">
            <span className={`pill status-pill ${highlightStatus ? 'ok' : ''}`}>Status: {tokenStatus}</span>
            <span className="pill">Last keep alive: {lastKeepAliveAt || 'Never'}</span>
            <span className="pill">Session time left: {sessionTimeLeft}</span>
          </div>
        </div>
        <PressButton
          className="btn ghost icon-btn"
          type="button"
          onPress={onToggleCollapsed}
          stopPropagationOnPress
          title={collapsed ? 'Expand authentication panel' : 'Collapse authentication panel'}
          aria-label={collapsed ? 'Expand authentication panel' : 'Collapse authentication panel'}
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
          <div className="auth-grid">
            <label>
              GraphQL endpoint
              <input
                type="url"
                value={endpoint}
                onChange={(event) => onEndpointChange(event.target.value)}
                placeholder="https://concord-frontend-api.centrastage.net/graphql"
              />
            </label>
            <label>
              Auth token
              <div className="token-row">
                <input
                  type="text"
                  value={token}
                  onChange={(event) => onTokenChange(event.target.value)}
                  placeholder="Paste your Datto RMM auth token"
                />
                <PressButton
                  className="btn"
                  type="button"
                  onPress={() => {
                    if (showSave) {
                      onSaveAuth();
                      return;
                    }
                    void onKeepAlive();
                  }}
                  disabled={loading || !token.trim()}
                >
                  <span className="btn-inline">
                    {showSave ? <SaveIcon className="btn-icon" /> : <RefreshIcon className="btn-icon" />}
                    {actionText}
                  </span>
                </PressButton>
                <PressButton className="btn ghost" type="button" onPress={onResetAuth}>
                  <span className="btn-inline">
                    <ResetIcon className="btn-icon" />
                    Reset auth
                  </span>
                </PressButton>
              </div>
            </label>
          </div>
        </>
      )}
    </section>
  );
}
