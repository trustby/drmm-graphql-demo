import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuditPanel } from './components/AuditPanel';
import { ActionSlideover } from './components/ActionSlideover';
import { DeviceTable } from './components/DeviceTable';
import { JsonViewer } from './components/JsonViewer';
import { TokenPanel } from './components/TokenPanel';
import { AUTH_SESSION_TTL_MS, DEFAULT_GRAPHQL_ENDPOINT, KEEP_ALIVE_INTERVAL_MS } from './lib/config';
import { formatErrorForUi } from './lib/errorFormatter';
import { GraphQLClient } from './lib/graphqlClient';
import { persistAuthConfig, loadAuthConfig } from './features/auth/tokenStore';
import { fetchDevices, keepAlive } from './features/devices/deviceService';
import { fetchDevicePatches } from './features/patches/patchService';
import { fetchDevicePatchPolicies } from './features/patches/policyService';
import type { Device } from './features/devices/deviceTypes';
import type { DevicePatchBuckets } from './features/patches/patchTypes';
import type { DevicePatchPoliciesData } from './features/patches/policyTypes';
import type { ApiRequestAuditEntry } from './types/graphql';

const PAGE_SIZE = 200;

export function App() {
  const savedConfig = loadAuthConfig();

  const [endpoint, setEndpoint] = useState(savedConfig.endpoint || DEFAULT_GRAPHQL_ENDPOINT);
  const [token, setToken] = useState(savedConfig.token);
  const [tokenStatus, setTokenStatus] = useState('Not validated');
  const [authValid, setAuthValid] = useState(false);
  const [authPanelCollapsed, setAuthPanelCollapsed] = useState(false);
  const [auditPanelCollapsed, setAuditPanelCollapsed] = useState(true);
  const [tokenDirty, setTokenDirty] = useState(false);
  const [lastKeepAliveAt, setLastKeepAliveAt] = useState('');
  const [lastKeepAliveMs, setLastKeepAliveMs] = useState<number | null>(null);
  const [sessionTimeLeft, setSessionTimeLeft] = useState('N/A');
  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [loadingKeepAlive, setLoadingKeepAlive] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [selectedDeviceAction, setSelectedDeviceAction] = useState<'patches' | 'policies' | null>(null);
  const [devicePatchBuckets, setDevicePatchBuckets] = useState<DevicePatchBuckets | null>(null);
  const [devicePatchPolicies, setDevicePatchPolicies] = useState<DevicePatchPoliciesData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorDetails, setErrorDetails] = useState('');
  const [auditEntries, setAuditEntries] = useState<ApiRequestAuditEntry[]>([]);
  const canUseDeviceGrid = Boolean(token.trim()) && !tokenDirty;

  const appendAuditEntry = useCallback((entry: ApiRequestAuditEntry) => {
    setAuditEntries((previous) => [entry, ...previous].slice(0, 200));
  }, []);

  const client = useMemo(
    () =>
      new GraphQLClient({
        endpoint,
        token,
        onAudit: appendAuditEntry,
      }),
    [appendAuditEntry, endpoint, token],
  );

  useEffect(() => {
    persistAuthConfig({ endpoint, token });
  }, [endpoint, token]);

  useEffect(() => {
    if (!authValid) {
      setDevices([]);
      setSelectedDevice(null);
      setSelectedDeviceAction(null);
      setDevicePatchBuckets(null);
      setDevicePatchPolicies(null);
    }
  }, [authValid]);

  useEffect(() => {
    if (!token.trim()) return;

    const intervalId = window.setInterval(() => {
      void handleKeepAlive();
    }, KEEP_ALIVE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [token, endpoint]);

  useEffect(() => {
    if (lastKeepAliveMs === null) {
      setSessionTimeLeft('N/A');
      return;
    }

    const updateSessionTimeLeft = () => {
      const remainingMs = AUTH_SESSION_TTL_MS - (Date.now() - lastKeepAliveMs);
      setSessionTimeLeft(formatSessionTimeLeft(remainingMs));
    };

    updateSessionTimeLeft();
    const timerId = window.setInterval(updateSessionTimeLeft, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [lastKeepAliveMs]);

  async function handleKeepAlive(): Promise<void> {
    if (!token.trim()) {
      clearErrorState();
      setTokenStatus('Missing token');
      setAuthValid(false);
      return;
    }

    setLoadingKeepAlive(true);
    clearErrorState();
    try {
      await keepAlive(client);
      const now = Date.now();
      setTokenStatus('Keep alive OK (HTTP 200)');
      setLastKeepAliveAt(new Date(now).toLocaleTimeString());
      setLastKeepAliveMs(now);
      setAuthValid(true);
      setTokenDirty(false);
      setAuthPanelCollapsed(true);
    } catch (error) {
      setTokenStatus('Keep alive failed');
      setAuthValid(false);
      captureError(error, 'Unknown keep alive error');
    } finally {
      setLoadingKeepAlive(false);
    }
  }

  async function loadDevices(): Promise<void> {
    if (!canUseDeviceGrid) {
      clearErrorState();
      setErrorMessage('Please save auth token before loading devices.');
      return;
    }

    setLoadingDevices(true);
    clearErrorState();
    try {
      const data = await fetchDevices(client, 0, PAGE_SIZE);
      setDevices(data.devices.devicePageEntries);
    } catch (error) {
      captureError(error, 'Unable to load devices');
    } finally {
      setLoadingDevices(false);
    }
  }

  async function handleLoadPatches(device: Device): Promise<void> {
    setActionLoading(true);
    clearErrorState();

    try {
      const buckets = await fetchDevicePatches(client, device.id);
      setDevicePatchBuckets(buckets);
    } catch (error) {
      setDevicePatchBuckets(null);
      captureError(error, 'Unable to load patches');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleLoadPatchPolicies(device: Device): Promise<void> {
    setActionLoading(true);
    clearErrorState();

    try {
      const policies = await fetchDevicePatchPolicies(client, device.id, 50);
      setDevicePatchPolicies(policies);
    } catch (error) {
      setDevicePatchPolicies(null);
      captureError(error, 'Unable to load patch policies');
    } finally {
      setActionLoading(false);
    }
  }

  function clearErrorState(): void {
    setErrorMessage('');
    setErrorDetails('');
  }

  function handleEndpointChange(value: string): void {
    setEndpoint(value);
    setAuthValid(false);
    setTokenStatus('Not validated');
    setLastKeepAliveAt('');
    setLastKeepAliveMs(null);
    setAuthPanelCollapsed(false);
  }

  function handleTokenChange(value: string): void {
    setToken(value);
    setTokenDirty(true);
    setAuthValid(false);
    setTokenStatus(value.trim() ? 'Not validated' : 'Missing token');
    setLastKeepAliveAt('');
    setLastKeepAliveMs(null);
    setAuthPanelCollapsed(false);
  }

  function handleResetAuth(): void {
    setToken('');
    setEndpoint(DEFAULT_GRAPHQL_ENDPOINT);
    setTokenStatus('Not validated');
    setLastKeepAliveAt('');
    setLastKeepAliveMs(null);
    setAuthValid(false);
    setTokenDirty(false);
    setAuthPanelCollapsed(false);
    setSelectedDevice(null);
    setSelectedDeviceAction(null);
    setDevicePatchBuckets(null);
    setDevicePatchPolicies(null);
    clearErrorState();
  }

  function handleSaveAuth(): void {
    clearErrorState();
    if (!token.trim()) {
      setTokenStatus('Missing token');
      setAuthValid(false);
      return;
    }

    setTokenStatus('Saved');
    setAuthValid(false);
    setTokenDirty(false);
    setAuthPanelCollapsed(true);
  }

  function handleOpenPatches(device: Device): void {
    setSelectedDevice(device);
    setSelectedDeviceAction('patches');
    setDevicePatchBuckets(null);
    setDevicePatchPolicies(null);
    void handleLoadPatches(device);
  }

  function handleOpenPatchPolicies(device: Device): void {
    setSelectedDevice(device);
    setSelectedDeviceAction('policies');
    setDevicePatchBuckets(null);
    setDevicePatchPolicies(null);
    void handleLoadPatchPolicies(device);
  }

  function handleCloseActionSlideover(): void {
    setSelectedDevice(null);
    setSelectedDeviceAction(null);
    setDevicePatchBuckets(null);
    setDevicePatchPolicies(null);
  }

  async function handleRefreshSelectedAction(): Promise<void> {
    if (!selectedDevice || !selectedDeviceAction) return;

    if (selectedDeviceAction === 'patches') {
      await handleLoadPatches(selectedDevice);
      return;
    }

    await handleLoadPatchPolicies(selectedDevice);
  }

  function captureError(error: unknown, fallbackTitle: string): void {
    const mapped = formatErrorForUi(error);
    setErrorMessage(mapped.title || fallbackTitle);
    setErrorDetails(mapped.details);
  }

  return (
    <main className="layout">
      <header className="top-bar">
        <div>
          <h1>Datto RMM GraphQL Demo</h1>
          <p>GraphQL endpoint demo app for secure auth, device listing, and per-device patch insights.</p>
        </div>
      </header>

      <TokenPanel
        endpoint={endpoint}
        token={token}
        tokenStatus={tokenStatus}
        authValid={authValid}
        tokenDirty={tokenDirty}
        collapsed={authPanelCollapsed}
        lastKeepAliveAt={lastKeepAliveAt}
        sessionTimeLeft={sessionTimeLeft}
        loading={loadingKeepAlive}
        onToggleCollapsed={() => setAuthPanelCollapsed((value) => !value)}
        onEndpointChange={handleEndpointChange}
        onTokenChange={handleTokenChange}
        onSaveAuth={handleSaveAuth}
        onKeepAlive={handleKeepAlive}
        onResetAuth={handleResetAuth}
      />

      <AuditPanel
        entries={auditEntries}
        onClear={() => setAuditEntries([])}
        collapsed={auditPanelCollapsed}
        onToggleCollapsed={() => setAuditPanelCollapsed((value) => !value)}
      />

      {canUseDeviceGrid && (
        <>
          <DeviceTable
            devices={devices}
            onGetPatches={handleOpenPatches}
            onGetPatchPolicies={handleOpenPatchPolicies}
            onRefresh={loadDevices}
            loading={loadingDevices}
          />
        </>
      )}

      {errorMessage && <div className="error-banner">{errorMessage}</div>}
      {errorDetails && (
        <section className="panel">
          <JsonViewer title="Error details" content={errorDetails} />
        </section>
      )}

      <ActionSlideover
        device={selectedDevice}
        mode={selectedDeviceAction}
        loading={actionLoading}
        patchBuckets={devicePatchBuckets}
        patchPolicies={devicePatchPolicies}
        onClose={handleCloseActionSlideover}
        onRefresh={handleRefreshSelectedAction}
      />
    </main>
  );
}

function formatSessionTimeLeft(remainingMs: number): string {
  if (remainingMs <= 0) return 'Expired';
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}
