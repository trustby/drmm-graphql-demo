import { GraphQLClient } from '../../lib/graphqlClient';
import { DEVICES_PAGINATED_QUERY } from './deviceQueries';
import type { DevicesPaginatedData } from './deviceTypes';

interface DevicePageInput {
  pageSize: number;
  offset: number;
  sortField: string;
  sortOrder: 'asc' | 'desc';
}

interface DevicesRequestVariables {
  filter: Record<string, never>;
  siteIds: string[];
  devicePageInput: DevicePageInput;
}

export async function fetchDevices(
  client: GraphQLClient,
  offset: number,
  pageSize: number,
): Promise<DevicesPaginatedData> {
  const variables: DevicesRequestVariables = {
    filter: {},
    siteIds: [],
    devicePageInput: {
      pageSize,
      offset,
      sortField: 'lastAuditDate',
      sortOrder: 'desc',
    },
  };

  return client.request<DevicesPaginatedData, DevicesRequestVariables>(DEVICES_PAGINATED_QUERY, variables);
}

export async function keepAlive(client: GraphQLClient): Promise<void> {
  await client.keepAlive();
}
