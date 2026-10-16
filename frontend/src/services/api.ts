import { BackendHealthResponse, BackendPredictionResponse } from '../types/perception';

/**
 * Resolves the target API endpoint URL based on environment.
 * - In local development: defaults to local FastAPI on http://127.0.0.1:8000 (or NEXT_PUBLIC_API_URL).
 * - In production: if NEXT_PUBLIC_API_URL is configured (e.g. dedicated backend), routes to that URL.
 *   If NEXT_PUBLIC_API_URL is omitted, routes relatively to `/api${path}`, matching Vercel's multi-service rewrites.
 *   Never attempts to connect to 127.0.0.1:8000 on a visitor's browser in production.
 */
function getApiEndpoint(path: '/health' | '/predict'): string {
  const customUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (customUrl) {
    const cleanBase = customUrl.replace(/\/+$/, '');
    return `${cleanBase}${path}`;
  }

  if (process.env.NODE_ENV === 'production') {
    return `/api${path}`;
  }

  return `http://127.0.0.1:8000${path}`;
}

export async function checkBackendHealth(): Promise<BackendHealthResponse> {
  const endpoint = getApiEndpoint('/health');
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Backend health check failed (${response.status}): ${errorBody}`);
  }

  return response.json();
}

export async function runYOLOInference(
  file: File,
  conf: number = 0.25,
  iou: number = 0.45,
  imgsz: number = 640
): Promise<BackendPredictionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('conf', conf.toString());
  formData.append('iou', iou.toString());
  formData.append('imgsz', imgsz.toString());

  const reqStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const endpoint = getApiEndpoint('/predict');

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 413) {
      const mbSize = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(
        `Payload too large (${mbSize} MB). Serverless cloud hosting (Vercel) enforces a 4.5 MB request payload limit. Please crop or resize your survey frame before submitting, or run on local workstation.`
      );
    }

    let errorDetail = `Inference failed with status ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson.detail) {
        errorDetail = errJson.detail;
      }
    } catch {
      const errText = await response.text();
      if (errText) errorDetail = errText;
    }
    throw new Error(errorDetail);
  }

  const data: BackendPredictionResponse = await response.json();
  const reqEnd = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const clientObservedMs = Math.round((reqEnd - reqStart) * 10) / 10;
  const lifecycleHeader = response.headers.get('x-backend-process-ms') || response.headers.get('x-backend-lifecycle-ms');

  if (data.timings) {
    data.timings.client_observed_ms = clientObservedMs;
    if (lifecycleHeader) {
      const parsed = parseFloat(lifecycleHeader);
      if (!Number.isNaN(parsed) && parsed > 0) {
        data.timings.backend_lifecycle_ms = parsed;
      }
    }
  }

  return data;
}
