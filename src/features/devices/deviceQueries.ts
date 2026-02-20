export const DEVICES_PAGINATED_QUERY = `
query devicesPaginated(
  $siteIds: [ID]
  $devicePageInput: DevicePageInput
  $filter: DeviceFiltersInput
  $filterRequestInput: FilterRequestInput
) {
  accountSummary(includeOnDemandSites: true) {
    id
    sitesCount
    __typename
  }
  devices(
    siteIds: $siteIds
    devicePageInput: $devicePageInput
    filter: $filter
    filterRequestInput: $filterRequestInput
  ) {
    pageInfo {
      totalCount
      pageCount
      offset
      __typename
    }
    devicePageEntries {
      id
      lastSeenDate
      lastAuditDate
      lastReboot
      hostname
      online
      deviceType
      operatingSystem
      description
      serialNumber
      avProduct
      siteId
      model
      siteName
      patchStatus
      __typename
    }
    __typename
  }
}
`;
