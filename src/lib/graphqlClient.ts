import {
  type ApiRequestAuditEntry,
  GraphQLHttpError,
  GraphQLNetworkError,
  GraphQLParseError,
  GraphQLRequestError,
  type GraphQLRequestContext,
  type GraphQLResponse,
} from '../types/graphql';

export interface GraphQLClientConfig {
  endpoint: string;
  token: string;
  onAudit?: (entry: ApiRequestAuditEntry) => void;
}

export class GraphQLClient {
  private endpoint: string;
  private token: string;
  private onAudit?: (entry: ApiRequestAuditEntry) => void;

  constructor(config: GraphQLClientConfig) {
    this.endpoint = config.endpoint;
    this.token = config.token;
    this.onAudit = config.onAudit;
  }

  updateConfig(config: GraphQLClientConfig): void {
    this.endpoint = config.endpoint;
    this.token = config.token;
    this.onAudit = config.onAudit;
  }

  async request<TData, TVariables = Record<string, unknown>>(
    query: string,
    variables?: TVariables,
  ): Promise<TData> {
    const startedAt = Date.now();
    const proxied = shouldUseLocalProxy(this.endpoint);
    const requestUrl = proxied ? '/api/graphql-proxy' : this.endpoint;
    const context: GraphQLRequestContext = {
      endpoint: this.endpoint,
      requestUrl,
      proxied,
      operationName: extractOperationName(query),
      variables: (variables ?? undefined) as Record<string, unknown> | undefined,
      timestamp: new Date().toISOString(),
    };
    const requestParameters: Record<string, unknown> = variables
      ? { variables: (variables as Record<string, unknown>) ?? {} }
      : {};
    const requestHeadersForAudit: Record<string, string> = {
      'Content-Type': 'application/json',
      'authentication-token': maskToken(this.token),
      ...(proxied ? { 'x-upstream-endpoint': this.endpoint } : {}),
    };
    const requestHeadersForNetwork: Record<string, string> = {
      'Content-Type': 'application/json',
      'authentication-token': this.token,
      ...(proxied ? { 'x-upstream-endpoint': this.endpoint } : {}),
    };

    let response: Response;
    try {
      response = await fetch(requestUrl, {
        method: 'POST',
        headers: requestHeadersForNetwork,
        body: JSON.stringify({ query, variables }),
      });
    } catch (error) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'graphql',
        method: 'POST',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        query: clip(query),
        variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
        errorName: 'GraphQLNetworkError',
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw new GraphQLNetworkError(
        'Network request failed. Check endpoint, browser CORS, and internet connectivity.',
        context,
        error instanceof Error ? error.message : String(error),
      );
    }

    const rawBody = await response.text();

    if (!response.ok) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'graphql',
        method: 'POST',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        status: response.status,
        statusText: response.statusText,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        query: clip(query),
        variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
        responseBody: formatResponseBodyForAudit(rawBody),
        errorName: 'GraphQLHttpError',
        errorMessage: `HTTP ${response.status} ${response.statusText}`,
      });
      throw new GraphQLHttpError(
        `HTTP ${response.status} ${response.statusText}`,
        response.status,
        response.statusText,
        rawBody,
        context,
      );
    }

    let payload: GraphQLResponse<TData>;
    try {
      payload = (rawBody ? JSON.parse(rawBody) : {}) as GraphQLResponse<TData>;
    } catch {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'graphql',
        method: 'POST',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        status: response.status,
        statusText: response.statusText,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        query: clip(query),
        variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
        responseBody: formatResponseBodyForAudit(rawBody),
        errorName: 'GraphQLParseError',
        errorMessage: 'Response was not valid JSON.',
      });
      throw new GraphQLParseError('Response was not valid JSON.', rawBody, context);
    }

    if (payload.errors?.length) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'graphql',
        method: 'POST',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        status: response.status,
        statusText: response.statusText,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        query: clip(query),
        variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
        responseBody: formatResponseBodyForAudit(rawBody),
        errorName: 'GraphQLRequestError',
        errorMessage: 'GraphQL request failed',
      });
      throw new GraphQLRequestError('GraphQL request failed', payload.errors, context, rawBody);
    }

    if (!payload.data) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'graphql',
        method: 'POST',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        status: response.status,
        statusText: response.statusText,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        query: clip(query),
        variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
        responseBody: formatResponseBodyForAudit(rawBody),
        errorName: 'GraphQLParseError',
        errorMessage: 'GraphQL request returned no data.',
      });
      throw new GraphQLParseError('GraphQL request returned no data.', rawBody, context);
    }

    this.emitAudit({
      id: buildAuditId(),
      kind: 'graphql',
      method: 'POST',
      operationName: context.operationName,
      endpoint: context.endpoint,
      requestUrl: context.requestUrl,
      proxied: context.proxied,
      timestamp: context.timestamp,
      durationMs: Date.now() - startedAt,
      success: true,
      status: response.status,
      statusText: response.statusText,
      requestParameters,
      requestHeaders: requestHeadersForAudit,
      query: clip(query),
      variables: variables ? ((variables as Record<string, unknown>) ?? undefined) : undefined,
      responseBody: formatResponseBodyForAudit(rawBody),
    });

    return payload.data;
  }

  async keepAlive(): Promise<void> {
    const startedAt = Date.now();
    const keepAliveEndpoint = buildKeepAliveEndpoint(this.endpoint);
    const proxied = shouldUseLocalProxy(keepAliveEndpoint);
    const requestUrl = proxied ? '/api/keep-alive-proxy' : keepAliveEndpoint;

    const context: GraphQLRequestContext = {
      endpoint: keepAliveEndpoint,
      requestUrl,
      proxied,
      operationName: 'GET keep-alive',
      timestamp: new Date().toISOString(),
    };
    const requestParameters: Record<string, unknown> = {};
    const requestHeadersForAudit: Record<string, string> = {
      'Authentication-Token': maskToken(this.token),
      ...(proxied ? { 'x-upstream-endpoint': keepAliveEndpoint } : {}),
    };
    const requestHeadersForNetwork: Record<string, string> = {
      'Authentication-Token': this.token,
      ...(proxied ? { 'x-upstream-endpoint': keepAliveEndpoint } : {}),
    };

    let response: Response;
    try {
      response = await fetch(requestUrl, {
        method: 'GET',
        headers: requestHeadersForNetwork,
      });
    } catch (error) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'keep-alive',
        method: 'GET',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        errorName: 'GraphQLNetworkError',
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw new GraphQLNetworkError(
        'Network request failed. Check endpoint, browser CORS, and internet connectivity.',
        context,
        error instanceof Error ? error.message : String(error),
      );
    }

    const rawBody = await response.text();

    if (!response.ok) {
      this.emitAudit({
        id: buildAuditId(),
        kind: 'keep-alive',
        method: 'GET',
        operationName: context.operationName,
        endpoint: context.endpoint,
        requestUrl: context.requestUrl,
        proxied: context.proxied,
        timestamp: context.timestamp,
        durationMs: Date.now() - startedAt,
        success: false,
        status: response.status,
        statusText: response.statusText,
        requestParameters,
        requestHeaders: requestHeadersForAudit,
        responseBody: formatResponseBodyForAudit(rawBody),
        errorName: 'GraphQLHttpError',
        errorMessage: `HTTP ${response.status} ${response.statusText}`,
      });
      throw new GraphQLHttpError(
        `HTTP ${response.status} ${response.statusText}`,
        response.status,
        response.statusText,
        rawBody,
        context,
      );
    }

    this.emitAudit({
      id: buildAuditId(),
      kind: 'keep-alive',
      method: 'GET',
      operationName: context.operationName,
      endpoint: context.endpoint,
      requestUrl: context.requestUrl,
      proxied: context.proxied,
      timestamp: context.timestamp,
      durationMs: Date.now() - startedAt,
      success: true,
      status: response.status,
      statusText: response.statusText,
      requestParameters,
      requestHeaders: requestHeadersForAudit,
      responseBody: formatResponseBodyForAudit(rawBody),
    });
  }

  private emitAudit(entry: ApiRequestAuditEntry): void {
    this.onAudit?.(entry);
  }
}

function extractOperationName(query: string): string {
  const match = query.match(/\b(query|mutation)\s+([A-Za-z0-9_]+)/);
  if (!match) return 'anonymous';
  return `${match[1]} ${match[2]}`;
}

function clip(value: string, max = 6000): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}\n...<truncated>`;
}

function buildAuditId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function maskToken(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return '<empty>';
  if (trimmed.length <= 8) return '****';
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

function formatResponseBodyForAudit(rawBody: string): unknown {
  const body = rawBody.trim();
  if (!body) return '';

  try {
    return JSON.parse(body) as unknown;
  } catch {
    return clip(rawBody);
  }
}

function shouldUseLocalProxy(endpoint: string): boolean {
  if (!/^https?:\/\//i.test(endpoint)) return false;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function buildKeepAliveEndpoint(graphqlEndpoint: string): string {
  const platform = extractPlatform(graphqlEndpoint);
  return `https://${platform}-frontend-api.centrastage.net/keep-alive`;
}

function extractPlatform(endpoint: string): string {
  const allowedPlatforms = new Set([
    'concord',
    'maint',
    'merlot',
    'pinotage',
    'sandbox',
    'staging',
    'syrah',
    'vidal',
    'zinfandel',
  ]);

  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch {
    throw new Error('Invalid endpoint URL. Provide a full https://.../graphql URL.');
  }

  const match = parsed.hostname.match(/^([a-z0-9-]+)-frontend-api\.centrastage\.net$/i);
  const platform = match?.[1]?.toLowerCase();

  if (!platform || !allowedPlatforms.has(platform)) {
    throw new Error(
      'Unable to determine Datto platform from endpoint. Use https://<platform>-frontend-api.centrastage.net/graphql.',
    );
  }

  return platform;
}
