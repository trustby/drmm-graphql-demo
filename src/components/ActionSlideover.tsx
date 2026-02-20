import { useEffect, useMemo, useState } from 'react';
import { formatDate } from '../lib/format';
import type { Device } from '../features/devices/deviceTypes';
import type { DevicePatchBuckets, PatchBucket, PatchEntry } from '../features/patches/patchTypes';
import type { DevicePatchPoliciesData, PatchPolicy, PatchPolicySchedule } from '../features/patches/policyTypes';
import { CloseIcon, RefreshIcon } from './Icons';
import { PressButton } from './PressButton';

interface ActionSlideoverProps {
  device: Device | null;
  mode: 'patches' | 'policies' | null;
  loading: boolean;
  patchBuckets: DevicePatchBuckets | null;
  patchPolicies: DevicePatchPoliciesData | null;
  onClose: () => void;
  onRefresh: () => Promise<void>;
}

function formatPatchSize(value: string | number | null): string {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'string') return value || 'N/A';
  if (!Number.isFinite(value)) return 'N/A';
  if (value < 1024) return `${value} B`;

  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = value;
  let unitIndex = -1;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

function PatchGrid({ bucket }: { bucket: PatchBucket }) {
  return (
    <div className="patch-cards-wrap">
      {bucket.patches.length === 0 && <div className="empty-row">No patches in this category.</div>}
      {bucket.patches.length > 0 && (
        <div className="patch-cards">
          {bucket.patches.map((patch: PatchEntry) => (
            <PatchCard key={patch.id} patch={patch} />
          ))}
        </div>
      )}
    </div>
  );
}

function PatchCard({ patch }: { patch: PatchEntry }) {
  const title = patch.title || 'N/A';
  const status = patch.installStatus || 'N/A';

  return (
    <article className="patch-card">
      <header className="patch-card-header">
        <h5 title={title}>{title}</h5>
        <span className="pill">{status}</span>
      </header>

      <dl className="patch-kv">
        <div>
          <dt>Patch id</dt>
          <dd title={patch.id}>{patch.id}</dd>
        </div>
        <div>
          <dt>Update id</dt>
          <dd title={patch.updateId || 'N/A'}>{patch.updateId || 'N/A'}</dd>
        </div>
        <div>
          <dt>KB article</dt>
          <dd title={patch.kbArticle || 'N/A'}>{patch.kbArticle || 'N/A'}</dd>
        </div>
        <div>
          <dt>Severity</dt>
          <dd title={patch.severity || 'N/A'}>{patch.severity || 'N/A'}</dd>
        </div>
        <div>
          <dt>Install status</dt>
          <dd title={status}>{status}</dd>
        </div>
        <div>
          <dt>Reboot behavior</dt>
          <dd title={patch.rebootBehavior || 'N/A'}>{patch.rebootBehavior || 'N/A'}</dd>
        </div>
        <div>
          <dt>User input required</dt>
          <dd title={formatBooleanValue(patch.userInputRequired)}>{formatBooleanValue(patch.userInputRequired)}</dd>
        </div>
        <div>
          <dt>Manual override</dt>
          <dd title={formatBooleanValue(patch.manualOverride)}>{formatBooleanValue(patch.manualOverride)}</dd>
        </div>
        <div>
          <dt>Max download size</dt>
          <dd title={formatPatchSize(patch.maxDownloadSize)}>{formatPatchSize(patch.maxDownloadSize)}</dd>
        </div>
        <div>
          <dt>Last deployment change</dt>
          <dd title={formatDate(patch.lastDeploymentChangeTime)}>{formatDate(patch.lastDeploymentChangeTime)}</dd>
        </div>
      </dl>
    </article>
  );
}

function formatBooleanValue(value: boolean | null): string {
  if (value === null || value === undefined) return 'N/A';
  return value ? 'Yes' : 'No';
}

function PatchPoliciesGrid({ data }: { data: DevicePatchPoliciesData | null }) {
  const policies = data?.devicePatchPolicies.patchPolicies ?? [];

  return (
    <div className="policy-cards-wrap">
      {policies.length === 0 && <div className="empty-row">No patch policies found for this device.</div>}
      {policies.length > 0 && (
        <div className="policy-cards">
          {policies.map((policy) => (
            <PatchPolicyCard key={policy.id} policy={policy} />
          ))}
        </div>
      )}
    </div>
  );
}

function PatchPolicyCard({ policy }: { policy: PatchPolicy }) {
  const name = policy.name || 'N/A';
  const owner = policy.owner || 'N/A';
  const policyType = policy.policyType || 'N/A';
  const lastRun = formatDate(policy.lastRun);
  const schedule = policy.schedule;

  return (
    <article className="policy-card">
      <header className="policy-card-header">
        <h5 title={name}>{name}</h5>
        <span className="pill">{policyType}</span>
      </header>

      <dl className="policy-kv">
        <div>
          <dt>Policy id</dt>
          <dd title={policy.id}>{policy.id}</dd>
        </div>
        <div>
          <dt>Owner</dt>
          <dd title={owner}>{owner}</dd>
        </div>
        <div>
          <dt>Last run</dt>
          <dd title={lastRun}>{lastRun}</dd>
        </div>
      </dl>

      <section className="policy-schedule">
        <h6>Schedule</h6>
        <dl className="policy-kv">
          <div>
            <dt>Schedule id</dt>
            <dd title={schedule?.id || 'N/A'}>{schedule?.id || 'N/A'}</dd>
          </div>
          <div>
            <dt>Start date</dt>
            <dd title={formatDate(schedule?.startDate || null)}>{formatDate(schedule?.startDate || null)}</dd>
          </div>
          <div>
            <dt>End date</dt>
            <dd title={formatDate(schedule?.endDate || null)}>{formatDate(schedule?.endDate || null)}</dd>
          </div>
          <div>
            <dt>Schedule type</dt>
            <dd title={schedule?.scheduleType || 'N/A'}>{schedule?.scheduleType || 'N/A'}</dd>
          </div>
          <div>
            <dt>Days</dt>
            <dd title={formatListValue(schedule?.days)}>{formatListValue(schedule?.days)}</dd>
          </div>
          <div>
            <dt>Months</dt>
            <dd title={formatListValue(schedule?.months)}>{formatListValue(schedule?.months)}</dd>
          </div>
          <div>
            <dt>Days of week</dt>
            <dd title={formatListValue(schedule?.daysOfWeek)}>{formatListValue(schedule?.daysOfWeek)}</dd>
          </div>
          <div>
            <dt>Day of year</dt>
            <dd title={formatNumberValue(schedule?.dayOfYear)}>{formatNumberValue(schedule?.dayOfYear)}</dd>
          </div>
          <div>
            <dt>Ordering</dt>
            <dd title={schedule?.ordering || 'N/A'}>{schedule?.ordering || 'N/A'}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}

function formatListValue(
  value: PatchPolicySchedule['days'] | PatchPolicySchedule['months'] | PatchPolicySchedule['daysOfWeek'] | undefined,
): string {
  if (!value || value.length === 0) return 'N/A';
  return value.join(', ');
}

function formatNumberValue(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'N/A';
  return String(value);
}

export function ActionSlideover({
  device,
  mode,
  loading,
  patchBuckets,
  patchPolicies,
  onClose,
  onRefresh,
}: ActionSlideoverProps) {
  const [activeTab, setActiveTab] = useState<'installed' | 'approvedPending' | 'notApproved'>('installed');

  const buckets = useMemo(
    () => ({
      installed: patchBuckets?.installed ?? emptyBucket('Installed', 'INSTALLED'),
      approvedPending: patchBuckets?.approvedPending ?? emptyBucket('Approved pending', 'APPROVED'),
      notApproved: patchBuckets?.notApproved ?? emptyBucket('Not approved', 'NOT_APPROVED'),
    }),
    [patchBuckets],
  );

  useEffect(() => {
    setActiveTab('installed');
  }, [device?.id, mode]);

  if (!device || !mode) return null;

  const activeBucket = buckets[activeTab];

  return (
    <aside className="slideover-backdrop" onClick={onClose}>
      <section className="slideover" onClick={(event) => event.stopPropagation()}>
        <header className="slideover-header">
          <h3>{mode === 'patches' ? `Patches: ${device.hostname || device.id}` : `Patch policies: ${device.hostname || device.id}`}</h3>
          <div className="slideover-actions">
            <PressButton className="btn" type="button" disabled={loading} onPress={() => void onRefresh()}>
              <span className="btn-inline">
                <RefreshIcon className="btn-icon" />
                {loading ? 'Refreshing...' : mode === 'patches' ? 'Refresh patches' : 'Refresh patch policies'}
              </span>
            </PressButton>
            <PressButton className="btn ghost" type="button" onPress={onClose}>
              <span className="btn-inline">
                <CloseIcon className="btn-icon" />
                Close
              </span>
            </PressButton>
          </div>
        </header>

        <div className="slideover-body patch-body">
          {mode === 'patches' && (
            <div className="patch-tabs" role="tablist" aria-label="Patch groups">
              <PressButton
                className={`patch-tab ${activeTab === 'installed' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'installed'}
                onPress={() => setActiveTab('installed')}
              >
                Installed ({buckets.installed.pageInfo.totalCount})
              </PressButton>
              <PressButton
                className={`patch-tab ${activeTab === 'approvedPending' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'approvedPending'}
                onPress={() => setActiveTab('approvedPending')}
              >
                Approved pending ({buckets.approvedPending.pageInfo.totalCount})
              </PressButton>
              <PressButton
                className={`patch-tab ${activeTab === 'notApproved' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'notApproved'}
                onPress={() => setActiveTab('notApproved')}
              >
                Not approved ({buckets.notApproved.pageInfo.totalCount})
              </PressButton>
            </div>
          )}

          {loading && ((mode === 'patches' && !patchBuckets) || (mode === 'policies' && !patchPolicies)) ? (
            <div className="empty-row">Loading {mode === 'patches' ? 'patches' : 'patch policies'}...</div>
          ) : (
            <div className="patch-tab-panel">{mode === 'patches' ? <PatchGrid bucket={activeBucket} /> : <PatchPoliciesGrid data={patchPolicies} />}</div>
          )}
        </div>
      </section>
    </aside>
  );
}

function emptyBucket(label: string, approvalFilter: PatchBucket['approvalFilter']): PatchBucket {
  return {
    approvalFilter,
    label,
    pageInfo: {
      offset: 0,
      pageCount: 0,
      totalCount: 0,
    },
    patches: [],
  };
}
