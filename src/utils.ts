// Safe Fetch handling
export const safeFetch = async <T>(url: string): Promise<T | null> => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`Fetch error for ${url}:`, err);
    return null;
  }
};

// Determine status levels for metrics
export const getCpuStatus = (load: number) => {
  if (load >= 90) return 'critical';
  if (load >= 70) return 'warning';
  return 'normal';
};

export const getMemStatus = (percentage: number) => {
  if (percentage >= 85) return 'critical';
  if (percentage >= 70) return 'warning';
  return 'normal';
};

export const getDiskStatus = (percentage: number) => {
  if (percentage >= 90) return 'critical';
  if (percentage >= 75) return 'warning';
  return 'normal';
};

// Format Helper: Bytes to GB
export const bytesToGb = (bytes: number) => {
  return (bytes / (1024 * 1024 * 1024)).toFixed(1);
};

// Format Helper: Network Bytes to Speed String
export const formatNetworkSpeed = (bytesPerSec: number) => {
  if (bytesPerSec >= 1024 * 1024) {
    return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`;
  }
  return `${(bytesPerSec / 1024).toFixed(0)} KB/s`;
};
