export interface Device {
  id: string;
  lastSeenDate: string | null;
  lastAuditDate: string | null;
  lastReboot: string | null;
  hostname: string;
  online: boolean;
  deviceType: string | null;
  operatingSystem: string | null;
  description: string | null;
  serialNumber: string | null;
  avProduct: string | null;
  siteId: string | null;
  model: string | null;
  siteName: string | null;
  patchStatus: string | null;
}

export interface DevicePageInfo {
  totalCount: number;
  pageCount: number;
  offset: number;
}

export interface DevicesPaginatedData {
  accountSummary: {
    id: string;
    sitesCount: number;
  };
  devices: {
    pageInfo: DevicePageInfo;
    devicePageEntries: Device[];
  };
}
