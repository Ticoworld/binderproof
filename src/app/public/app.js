const state = {
  latestContractAddress: '',
};

const stackStatus = document.getElementById('stack-status');
const refreshStatusButton = document.getElementById('refresh-status');
const contractorForm = document.getElementById('contractor-form');
const contractorFeedback = document.getElementById('contractor-feedback');
const contractorError = document.getElementById('contractor-error');
const contractorResult = document.getElementById('contractor-result');
const verifierForm = document.getElementById('verifier-form');
const verifierInput = document.getElementById('verifier-contract-address');
const verifierFeedback = document.getElementById('verifier-feedback');
const verifierError = document.getElementById('verifier-error');
const verifierResult = document.getElementById('verifier-result');
const reuseLatestAddressButton = document.getElementById('reuse-latest-address');

function setText(element, value) {
  element.textContent = value;
}

function renderDefinitionList(container, values, emptyMessage) {
  if (!values) {
    container.innerHTML = `<div><dt>contractAddress</dt><dd>${emptyMessage}</dd></div>`;
    return;
  }

  container.innerHTML = Object.entries(values).map(([key, value]) => (
    `<div><dt>${key}</dt><dd>${String(value)}</dd></div>`
  )).join('');
}

function renderStack(payload) {
  const { stack, latestContractAddress } = payload;
  state.latestContractAddress = latestContractAddress || '';

  if (!verifierInput.value && state.latestContractAddress) {
    verifierInput.value = state.latestContractAddress;
  }

  stackStatus.innerHTML = [
    stack.proofServer,
    stack.node,
    stack.indexer,
  ].map((service) => `
    <article class="status-card ${service.ok ? 'ok' : 'fail'}">
      <h3>${service.label}</h3>
      <p>${service.ok ? 'Reachable' : 'Unavailable'}</p>
      <p>${service.detail}</p>
      <p class="status-url">${service.url}</p>
    </article>
  `).join('');
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'content-type': 'application/json',
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Request failed.');
  }

  return payload;
}

async function refreshStatus() {
  refreshStatusButton.disabled = true;
  try {
    const payload = await requestJson('/api/status', { method: 'GET' });
    renderStack(payload);
  } catch (error) {
    stackStatus.innerHTML = `
      <article class="status-card fail">
        <h3>App status</h3>
        <p>${error instanceof Error ? error.message : 'Unable to load status.'}</p>
      </article>
    `;
  } finally {
    refreshStatusButton.disabled = false;
  }
}

function collectContractorPayload(form) {
  const formData = new FormData(form);
  return {
    workerACertificationValid: formData.get('workerACertificationValid') === 'on',
    workerATrainingComplete: formData.get('workerATrainingComplete') === 'on',
    workerBCertificationValid: formData.get('workerBCertificationValid') === 'on',
    workerBTrainingComplete: formData.get('workerBTrainingComplete') === 'on',
    inspectionCurrent: formData.get('inspectionCurrent') === 'on',
    hasRecentSeriousIncident: formData.get('hasRecentSeriousIncident') === 'on',
  };
}

async function handleContractorSubmit(event) {
  event.preventDefault();
  contractorError.textContent = '';
  contractorFeedback.textContent = 'Submitting to the live BinderProof contract path...';
  contractorForm.querySelector('button[type="submit"]').disabled = true;

  try {
    const payload = await requestJson('/api/contractor/submit', {
      method: 'POST',
      body: JSON.stringify(collectContractorPayload(contractorForm)),
    });

    renderDefinitionList(
      contractorResult,
      payload.result,
      'Waiting for a contract-backed submission.',
    );
    state.latestContractAddress = payload.latestContractAddress || payload.result.contractAddress;
    verifierInput.value = state.latestContractAddress || verifierInput.value;
    contractorFeedback.textContent = 'Contract-backed submission completed.';
    await refreshStatus();
  } catch (error) {
    contractorFeedback.textContent = '';
    contractorError.textContent = error instanceof Error ? error.message : 'Submission failed.';
  } finally {
    contractorForm.querySelector('button[type="submit"]').disabled = false;
  }
}

async function handleVerifierRead(event) {
  event.preventDefault();
  verifierError.textContent = '';
  verifierFeedback.textContent = 'Reading the public BinderProof ledger result...';
  verifierForm.querySelector('button[type="submit"]').disabled = true;

  try {
    const payload = await requestJson('/api/verifier/read', {
      method: 'POST',
      body: JSON.stringify({
        contractAddress: verifierInput.value.trim() || undefined,
      }),
    });

    renderDefinitionList(
      verifierResult,
      payload.result,
      'Enter or reuse a contract address to query the ledger.',
    );
    verifierFeedback.textContent = 'Public ledger query completed.';
  } catch (error) {
    verifierFeedback.textContent = '';
    verifierError.textContent = error instanceof Error ? error.message : 'Verifier query failed.';
  } finally {
    verifierForm.querySelector('button[type="submit"]').disabled = false;
  }
}

refreshStatusButton.addEventListener('click', () => {
  void refreshStatus();
});

reuseLatestAddressButton.addEventListener('click', () => {
  if (!state.latestContractAddress) {
    contractorError.textContent = 'No local-session contract address is available yet.';
    return;
  }

  verifierInput.value = state.latestContractAddress;
  contractorError.textContent = '';
});

contractorForm.addEventListener('submit', (event) => {
  void handleContractorSubmit(event);
});

verifierForm.addEventListener('submit', (event) => {
  void handleVerifierRead(event);
});

renderDefinitionList(
  contractorResult,
  null,
  'Waiting for a contract-backed submission.',
);
renderDefinitionList(
  verifierResult,
  null,
  'Enter or reuse a contract address to query the ledger.',
);
void refreshStatus();
