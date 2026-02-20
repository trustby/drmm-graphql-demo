export interface GraphQLErrorItem {
  message: string;
  path?: Array<string | number>;
  extensions?: Record<string, unknown>;
}

export interface GraphQLResponse<TData> {
  data?: TData;
  errors?: GraphQLErrorItem[];
}

export interface ApiRequestAuditEntry {
  id: string;
  kind: 'graphql' | 'keep-alive';
  method: 'GET' | 'POST';
  operationName: string;
  endpoint: string;
  requestUrl: string;
  proxied: boolean;
  timestamp: string;
  durationMs: number;
  success: boolean;
  status?: number;
  statusText?: string;
  requestParameters?: Record<string, unknown>;
  requestHeaders?: Record<string, string>;
  query?: string;
  variables?: Record<string, unknown>;
  responseBody?: unknown;
  errorName?: string;
  errorMessage?: string;
}

export interface GraphQLRequestContext {
  endpoint: string;
  requestUrl: string;
  proxied: boolean;
  operationName: string;
  variables?: Record<string, unknown>;
  timestamp: string;
}

export class GraphQLHttpError extends Error {
  public readonly status: number;
  public readonly statusText: string;
  public readonly responseBody: string;
  public readonly context: GraphQLRequestContext;

  constructor(
    message: string,
    status: number,
    statusText: string,
    responseBody: string,
    context: GraphQLRequestContext,
  ) {
    super(message);
    this.name = 'GraphQLHttpError';
    this.status = status;
    this.statusText = statusText;
    this.responseBody = responseBody;
    this.context = context;
  }
}

export class GraphQLNetworkError extends Error {
  public readonly context: GraphQLRequestContext;
  public readonly causeMessage?: string;

  constructor(message: string, context: GraphQLRequestContext, causeMessage?: string) {
    super(message);
    this.name = 'GraphQLNetworkError';
    this.context = context;
    this.causeMessage = causeMessage;
  }
}

export class GraphQLParseError extends Error {
  public readonly responseBody: string;
  public readonly context: GraphQLRequestContext;

  constructor(message: string, responseBody: string, context: GraphQLRequestContext) {
    super(message);
    this.name = 'GraphQLParseError';
    this.responseBody = responseBody;
    this.context = context;
  }
}

export class GraphQLRequestError extends Error {
  public readonly errors: GraphQLErrorItem[];
  public readonly context: GraphQLRequestContext;
  public readonly responseBody: string;

  constructor(message: string, errors: GraphQLErrorItem[], context: GraphQLRequestContext, responseBody: string) {
    super(message);
    this.name = 'GraphQLRequestError';
    this.errors = errors;
    this.context = context;
    this.responseBody = responseBody;
  }
}
