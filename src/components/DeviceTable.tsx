import { formatDate } from '../lib/format';
import type { Device } from '../features/devices/deviceTypes';
import { PatchesIcon, PolicyIcon, RefreshIcon } from './Icons';
import { PressButton } from './PressButton';

interface DeviceTableProps {
  devices: Device[];
  onGetPatches: (device: Device) => void;
  onGetPatchPolicies: (device: Device) => void;
  onRefresh: () => Promise<void>;
  loading: boolean;
}

export function DeviceTable({ devices, onGetPatches, onGetPatchPolicies, onRefresh, loading }: DeviceTableProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div className="devices-title-inline">
          <h2>Managed devices ({devices.length})</h2>
          <span className="pill sort-pill" title="Sorted by last audit date, newest first">
            Sorted by Last audit (desc)
          </span>
        </div>
        <PressButton className="btn" type="button" onPress={() => void onRefresh()} disabled={loading}>
          <span className="btn-inline">
            <RefreshIcon className="btn-icon" />
            {loading ? 'Refreshing...' : 'Refresh'}
          </span>
        </PressButton>
      </div>

      <div className="table-wrap">
        <table className="devices-table">
          <colgroup>
            <col className="device-col-main" />
            <col className="device-col-health" />
            <col className="device-col-platform" />
            <col className="device-col-last-audit" />
            <col className="device-col-actions" />
          </colgroup>
          <thead>
            <tr>
              <th>Device</th>
              <th>Health</th>
              <th>Platform</th>
              <th className="active-sort">Last audit ↓</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && devices.length === 0 && (
              <tr>
                <td colSpan={5} className="empty-row">
                  No devices loaded yet.
                </td>
              </tr>
            )}
            {devices.map((device) => {
              const hostname = device.hostname || 'N/A';
              const site = device.siteName || 'N/A';
              const status = device.online ? 'Online' : 'Offline';
              const type = device.deviceType || 'N/A';
              const model = device.model || 'N/A';
              const os = device.operatingSystem || 'N/A';
              const av = device.avProduct || 'N/A';
              const serial = device.serialNumber || 'N/A';
              const patch = device.patchStatus || 'N/A';
              const lastSeen = formatDate(device.lastSeenDate);
              const lastAudit = formatDate(device.lastAuditDate);
              const hardware = model !== 'N/A' ? model : type;

              return (
                <tr key={device.id}>
                  <td>
                    <div className="device-cell">
                      <span className="cell-primary" title={hostname}>
                        {hostname}
                      </span>
                      <span className="cell-secondary" title={site}>
                        {site}
                      </span>
                      <span className="cell-meta" title={hardware}>
                        {hardware}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="device-cell">
                      <span className={`device-status-chip ${device.online ? 'online' : 'offline'}`}>{status}</span>
                      <span className="cell-secondary" title={`Patch: ${patch}`}>
                        Patch: {patch}
                      </span>
                      <span className="cell-meta" title={`Last seen: ${lastSeen}`}>
                        Last seen: {lastSeen}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="device-cell">
                      <span className="cell-primary" title={os}>
                        {os}
                      </span>
                      <span className="cell-secondary" title={`AV: ${av}`}>
                        AV: {av}
                      </span>
                      <span className="cell-meta" title={`Serial: ${serial}`}>
                        Serial: {serial}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="device-cell">
                      <span className="cell-primary" title={lastAudit}>
                        {lastAudit}
                      </span>
                    </div>
                  </td>
                  <td className="action-cell">
                    <div className="action-buttons compact">
                      <PressButton className="btn" type="button" onPress={() => onGetPatches(device)}>
                        <span className="btn-inline">
                          <PatchesIcon className="btn-icon" />
                          Patches...
                        </span>
                      </PressButton>
                      <PressButton className="btn" type="button" onPress={() => onGetPatchPolicies(device)}>
                        <span className="btn-inline">
                          <PolicyIcon className="btn-icon" />
                          Patch policies
                        </span>
                      </PressButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
