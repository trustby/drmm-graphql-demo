import { ENDPOINT_STORAGE_KEY, TOKEN_STORAGE_KEY, DEFAULT_GRAPHQL_ENDPOINT } from '../../lib/config';

export interface SavedAuthConfig {
  token: string;
  endpoint: string;
}

export function loadAuthConfig(): SavedAuthConfig {
  const storedEndpoint = localStorage.getItem(ENDPOINT_STORAGE_KEY);
  const endpoint =
    storedEndpoint === 'https://concord-api.centrastage.net/graphql'
      ? DEFAULT_GRAPHQL_ENDPOINT
      : storedEndpoint ?? DEFAULT_GRAPHQL_ENDPOINT;

  return {
    token: localStorage.getItem(TOKEN_STORAGE_KEY) ?? '',
    endpoint,
  };
}

export function persistAuthConfig(config: SavedAuthConfig): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, config.token);
  localStorage.setItem(ENDPOINT_STORAGE_KEY, config.endpoint);
}
