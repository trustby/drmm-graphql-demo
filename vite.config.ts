import { defineConfig, type Plugin } from 'vite';

const DEFAULT_UPSTREAM_GRAPHQL_ENDPOINT = 'https://concord-frontend-api.centrastage.net/graphql';
const DEFAULT_UPSTREAM_KEEP_ALIVE_ENDPOINT = 'https://concord-frontend-api.centrastage.net/keep-alive';

function dattoGraphqlProxyPlugin(): Plugin {
  return {
    name: 'datto-graphql-proxy',
    configureServer(server) {
      server.middlewares.use('/api/graphql-proxy', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
          return;
        }

        const upstreamEndpoint = sanitizeUpstreamEndpoint(
          readHeader(req.headers['x-upstream-endpoint']),
          '/graphql',
          DEFAULT_UPSTREAM_GRAPHQL_ENDPOINT,
        );
        if (!upstreamEndpoint) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error:
                'Invalid upstream endpoint. Expected https://{platform}-frontend-api.centrastage.net/graphql',
            }),
          );
          return;
        }

        const token = readHeader(req.headers['authentication-token']) ?? '';
        const requestBody = await readBody(req);

        try {
          const upstreamResponse = await fetch(upstreamEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'authentication-token': token,
            },
            body: requestBody,
          });

          const body = await upstreamResponse.text();
          const contentType = upstreamResponse.headers.get('content-type') ?? 'application/json; charset=utf-8';

          res.statusCode = upstreamResponse.status;
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        } catch (error) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: 'Proxy request to Datto endpoint failed.',
              details: error instanceof Error ? error.message : String(error),
              upstreamEndpoint,
            }),
          );
        }
      });

      server.middlewares.use('/api/keep-alive-proxy', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed. Use GET.' }));
          return;
        }

        const upstreamEndpoint = sanitizeUpstreamEndpoint(
          readHeader(req.headers['x-upstream-endpoint']),
          '/keep-alive',
          DEFAULT_UPSTREAM_KEEP_ALIVE_ENDPOINT,
        );
        if (!upstreamEndpoint) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error:
                'Invalid upstream endpoint. Expected https://{platform}-frontend-api.centrastage.net/keep-alive',
            }),
          );
          return;
        }

        const token = readHeader(req.headers['authentication-token']) ?? '';

        try {
          const upstreamResponse = await fetch(upstreamEndpoint, {
            method: 'GET',
            headers: {
              'Authentication-Token': token,
            },
          });

          const body = await upstreamResponse.text();
          const contentType = upstreamResponse.headers.get('content-type') ?? 'text/plain; charset=utf-8';

          res.statusCode = upstreamResponse.status;
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        } catch (error) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: 'Proxy keep-alive request failed.',
              details: error instanceof Error ? error.message : String(error),
              upstreamEndpoint,
            }),
          );
        }
      });
    },
  };
}

function readHeader(value: string | string[] | undefined): string | undefined {
  if (!value) return undefined;
  if (Array.isArray(value)) return value[0];
  return value;
}

function sanitizeUpstreamEndpoint(
  value: string | undefined,
  expectedPath: '/graphql' | '/keep-alive',
  defaultEndpoint: string,
): string | null {
  const candidate = value?.trim() || defaultEndpoint;

  try {
    const parsed = new URL(candidate);
    const validHost = parsed.hostname.endsWith('-frontend-api.centrastage.net');
    const validPath = parsed.pathname === expectedPath;

    if (parsed.protocol !== 'https:' || !validHost || !validPath) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

async function readBody(req: NodeJS.ReadableStream): Promise<string> {
  const chunks: Uint8Array[] = [];

  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }

  return Buffer.concat(chunks).toString('utf-8');
}

export default defineConfig({
  plugins: [dattoGraphqlProxyPlugin()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
