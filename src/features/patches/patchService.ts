import { GraphQLClient } from '../../lib/graphqlClient';
import { PATCHES_QUERY } from './patchQueries';
import type { DevicePatchBuckets, PatchApprovalFilter, PatchBucket, PatchesQueryData } from './patchTypes';

interface PatchesRequestVariables {
  pageInput: {
    pageSize: number;
    offset: number;
    sortField: 'TITLE';
    sortOrder: 'asc' | 'desc';
  };
  filter: {
    approvalFilter: PatchApprovalFilter;
    queryType: 'DEVICE';
    id: string;
  };
}

const PAGE_SIZE = 50;

async function fetchPatchBucket(
  client: GraphQLClient,
  deviceId: string,
  approvalFilter: PatchApprovalFilter,
  label: string,
): Promise<PatchBucket> {
  const variables: PatchesRequestVariables = {
    pageInput: {
      pageSize: PAGE_SIZE,
      offset: 0,
      sortField: 'TITLE',
      sortOrder: 'asc',
    },
    filter: {
      approvalFilter,
      queryType: 'DEVICE',
      id: deviceId,
    },
  };

  const data = await client.request<PatchesQueryData, PatchesRequestVariables>(PATCHES_QUERY, variables);

  return {
    approvalFilter,
    label,
    pageInfo: data.patches.pageInfo,
    patches: data.patches.patches,
  };
}

export async function fetchDevicePatches(client: GraphQLClient, deviceId: string): Promise<DevicePatchBuckets> {
  const [installed, approvedPending, notApproved] = await Promise.all([
    fetchPatchBucket(client, deviceId, 'INSTALLED', 'Installed'),
    fetchPatchBucket(client, deviceId, 'APPROVED', 'Approved pending'),
    fetchPatchBucket(client, deviceId, 'NOT_APPROVED', 'Not approved'),
  ]);

  return {
    installed,
    approvedPending,
    notApproved,
  };
}
