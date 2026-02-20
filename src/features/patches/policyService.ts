import { GraphQLClient } from '../../lib/graphqlClient';
import { DEVICE_PATCH_POLICIES_QUERY } from './policyQueries';
import type { DevicePatchPoliciesData } from './policyTypes';

interface DevicePatchPoliciesVariables {
  deviceId: string;
  pageSize: number;
}

export async function fetchDevicePatchPolicies(
  client: GraphQLClient,
  deviceId: string,
  pageSize = 50,
): Promise<DevicePatchPoliciesData> {
  const variables: DevicePatchPoliciesVariables = {
    deviceId,
    pageSize,
  };

  return client.request<DevicePatchPoliciesData, DevicePatchPoliciesVariables>(
    DEVICE_PATCH_POLICIES_QUERY,
    variables,
  );
}
