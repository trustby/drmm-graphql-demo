import {
  GraphQLHttpError,
  GraphQLNetworkError,
  GraphQLParseError,
  GraphQLRequestError,
} from '../types/graphql';

function clip(value: string, max = 4000): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}\n...<truncated>`;
}

export function formatErrorForUi(error: unknown): { title: string; details: string } {
  if (error instanceof GraphQLHttpError) {
    return {
      title: `${error.message}`,
      details: JSON.stringify(
        {
          type: error.name,
          message: error.message,
          status: error.status,
          statusText: error.statusText,
          responseBody: clip(error.responseBody),
          request: error.context,
        },
        null,
        2,
      ),
    };
  }

  if (error instanceof GraphQLRequestError) {
    return {
      title: error.message,
      details: JSON.stringify(
        {
          type: error.name,
          message: error.message,
          errors: error.errors,
          responseBody: clip(error.responseBody),
          request: error.context,
        },
        null,
        2,
      ),
    };
  }

  if (error instanceof GraphQLParseError) {
    return {
      title: error.message,
      details: JSON.stringify(
        {
          type: error.name,
          message: error.message,
          responseBody: clip(error.responseBody),
          request: error.context,
        },
        null,
        2,
      ),
    };
  }

  if (error instanceof GraphQLNetworkError) {
    return {
      title: error.message,
      details: JSON.stringify(
        {
          type: error.name,
          message: error.message,
          causeMessage: error.causeMessage,
          request: error.context,
        },
        null,
        2,
      ),
    };
  }

  if (error instanceof Error) {
    return {
      title: error.message,
      details: JSON.stringify(
        {
          type: error.name,
          message: error.message,
          stack: error.stack,
        },
        null,
        2,
      ),
    };
  }

  return {
    title: 'Unknown error',
    details: JSON.stringify({ value: error }, null, 2),
  };
}
