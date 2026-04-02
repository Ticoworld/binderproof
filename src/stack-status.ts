import { getConfig } from './config.js';

export type StackDependency = 'proofServer' | 'node' | 'indexer';

export type ServiceStatus = {
  label: string;
  url: string;
  ok: boolean;
  detail: string;
};

export type LocalStackStatus = Record<StackDependency, ServiceStatus> & {
  submitReady: boolean;
  verifyReady: boolean;
};

type ServiceCheck = {
  label: string;
  url: string;
  run(): Promise<ServiceStatus>;
};

async function checkHttpText(
  label: string,
  url: string,
): Promise<ServiceStatus> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(2_500),
    });

    const detail = (await response.text()).trim();
    if (!response.ok) {
      return {
        label,
        url,
        ok: false,
        detail: `${response.status} ${response.statusText}`.trim(),
      };
    }

    return {
      label,
      url,
      ok: true,
      detail: detail || 'reachable',
    };
  } catch (error) {
    return {
      label,
      url,
      ok: false,
      detail: error instanceof Error ? error.message : 'Request failed.',
    };
  }
}

async function checkIndexerGraphql(url: string): Promise<ServiceStatus> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        query: 'query BinderProofHealth { __typename }',
      }),
      signal: AbortSignal.timeout(2_500),
    });

    const detail = await response.text();
    if (!response.ok) {
      return {
        label: 'Indexer GraphQL',
        url,
        ok: false,
        detail: `${response.status} ${response.statusText}`.trim(),
      };
    }

    if (!detail.includes('__typename')) {
      return {
        label: 'Indexer GraphQL',
        url,
        ok: false,
        detail: 'Health query did not return __typename.',
      };
    }

    return {
      label: 'Indexer GraphQL',
      url,
      ok: true,
      detail: 'GraphQL query responded.',
    };
  } catch (error) {
    return {
      label: 'Indexer GraphQL',
      url,
      ok: false,
      detail: error instanceof Error ? error.message : 'Request failed.',
    };
  }
}

export async function getLocalStackStatus(): Promise<LocalStackStatus> {
  const config = getConfig();
  const checks: Record<StackDependency, ServiceCheck> = {
    proofServer: {
      label: 'Proof server',
      url: `${config.proofServer}/version`,
      run: () => checkHttpText('Proof server', `${config.proofServer}/version`),
    },
    node: {
      label: 'Node health',
      url: `${config.node}/health`,
      run: () => checkHttpText('Node health', `${config.node}/health`),
    },
    indexer: {
      label: 'Indexer GraphQL',
      url: config.indexer,
      run: () => checkIndexerGraphql(config.indexer),
    },
  };

  const [proofServer, node, indexer] = await Promise.all([
    checks.proofServer.run(),
    checks.node.run(),
    checks.indexer.run(),
  ]);

  return {
    proofServer,
    node,
    indexer,
    submitReady: proofServer.ok && node.ok && indexer.ok,
    verifyReady: indexer.ok,
  };
}

export function describeUnavailableServices(
  status: LocalStackStatus,
  dependencies: readonly StackDependency[],
): string {
  const unavailable = dependencies
    .map((dependency) => status[dependency])
    .filter((service) => !service.ok)
    .map((service) => `${service.label} (${service.url}): ${service.detail}`);

  return unavailable.join('; ');
}

export function getSubmissionUnavailableReason(
  status: LocalStackStatus,
): string | null {
  if (status.submitReady) {
    return null;
  }

  return describeUnavailableServices(status, ['proofServer', 'node', 'indexer']);
}

export function getVerifierUnavailableReason(
  status: LocalStackStatus,
): string | null {
  if (status.verifyReady) {
    return null;
  }

  return describeUnavailableServices(status, ['indexer']);
}
