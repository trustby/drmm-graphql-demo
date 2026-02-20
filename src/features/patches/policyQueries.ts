export const DEVICE_PATCH_POLICIES_QUERY = `
query devicePatchPolicies($deviceId: ID!, $pageSize: Int!) {
  devicePatchPolicies(deviceId: $deviceId, pageInput: { pageSize: $pageSize }) {
    pageInfo {
      totalCount
      pageCount
      offset
      __typename
    }
    patchPolicies {
      id
      name
      lastRun
      owner
      policyType
      schedule {
        id
        startDate
        endDate
        scheduleType
        days
        months
        daysOfWeek
        dayOfYear
        ordering
        __typename
      }
      __typename
    }
    __typename
  }
}
`;
