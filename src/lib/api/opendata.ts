import { getOpenDataUrl } from "@/config/env";

export type OpenDataResponse<T = unknown> = {
  success?: boolean;
  message?: string;
  data?: T;
} & Record<string, unknown>;

export async function fetchOpenData<T = unknown>(
  datasetId?: string,
  init?: RequestInit,
): Promise<OpenDataResponse<T>> {
  const url = getOpenDataUrl(datasetId);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    ...init,
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`OpenData request failed: ${response.status}`);
  }

  return (await response.json()) as OpenDataResponse<T>;
}
