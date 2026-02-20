export const PATCHES_QUERY = `
query patches($filter: PatchFilterInput!, $pageInput: PatchPageInput) {
  patches(filter: $filter, pageInput: $pageInput) {
    pageInfo {
      offset
      pageCount
      totalCount
      __typename
    }
    patches {
      id
      updateId
      title
      lastDeploymentChangeTime
      severity
      maxDownloadSize
      rebootBehavior
      userInputRequired
      kbArticle
      manualOverride
      installStatus
      __typename
    }
    __typename
  }
}
`;
