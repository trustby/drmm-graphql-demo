export type PatchApprovalFilter = 'INSTALLED' | 'APPROVED' | 'NOT_APPROVED';

export interface PatchPageInfo {
  offset: number;
  pageCount: number;
  totalCount: number;
}

export interface PatchEntry {
  id: string;
  updateId: string | null;
  title: string | null;
  lastDeploymentChangeTime: string | null;
  severity: string | null;
  maxDownloadSize: string | number | null;
  rebootBehavior: string | null;
  userInputRequired: boolean | null;
  kbArticle: string | null;
  manualOverride: boolean | null;
  installStatus: string | null;
}

export interface PatchesQueryData {
  patches: {
    pageInfo: PatchPageInfo;
    patches: PatchEntry[];
  };
}

export interface PatchBucket {
  approvalFilter: PatchApprovalFilter;
  label: string;
  pageInfo: PatchPageInfo;
  patches: PatchEntry[];
}

export interface DevicePatchBuckets {
  installed: PatchBucket;
  approvedPending: PatchBucket;
  notApproved: PatchBucket;
}
