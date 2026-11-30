const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

/**
 * Checks system health and SQLite database connectivity
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server returned ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error(`Cannot connect to backend server at ${API_BASE_URL}. Please ensure FastAPI is running on port 8000.`);
    }
    throw error;
  }
}

/**
 * Retrieves all registered complaints from the database
 */
export async function getComplaints() {
  try {
    const response = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Failed to retrieve complaints: HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error(`Backend unavailable at ${API_BASE_URL}. Ensure uvicorn is running.`);
    }
    throw error;
  }
}

/**
 * Submits a new grievance to the FastAPI backend
 * Returns the created complaint including reference_id
 */
export async function createComplaint(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 422 && errorData.detail) {
        // Validation error from Pydantic
        const message = Array.isArray(errorData.detail)
          ? errorData.detail.map(d => `${d.loc?.join(' -> ')}: ${d.msg}`).join(', ')
          : JSON.stringify(errorData.detail);
        throw new Error(`Validation Error: ${message}`);
      }
      throw new Error(errorData.detail || `Submission failed with HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error(`Cannot reach backend at ${API_BASE_URL}. Please check if the FastAPI server is running.`);
    }
    throw error;
  }
}


/**
 * Demo submission on the backend: moves a Draft to "Submitted" so the backend
 * record matches the local one. Does NOT file anything with a government authority.
 */
export async function submitComplaintOnBackend(referenceId) {
  const response = await fetch(`${API_BASE_URL}/complaints/${encodeURIComponent(referenceId)}/submit`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Submit failed with HTTP ${response.status}`);
  }
  return await response.json();
}
