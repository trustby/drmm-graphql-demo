export interface PatchPolicySchedule {
  id: string;
  startDate: string | null;
  endDate: string | null;
  scheduleType: string | null;
  days: Array<number | string> | null;
  months: Array<number | string> | null;
  daysOfWeek: Array<number | string> | null;
  dayOfYear: number | null;
  ordering: string | null;
}

export interface PatchPolicy {
  id: string;
  name: string | null;
  lastRun: string | null;
  owner: string | null;
  policyType: string | null;
  schedule: PatchPolicySchedule | null;
}

export interface DevicePatchPoliciesData {
  devicePatchPolicies: {
    pageInfo: {
      totalCount: number;
      pageCount: number;
      offset: number;
    };
    patchPolicies: PatchPolicy[];
  };
}
