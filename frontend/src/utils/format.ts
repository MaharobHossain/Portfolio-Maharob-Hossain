import axios from 'axios';

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function extractApiError(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as unknown;
    if (typeof data === 'string') {
      const trimmed = data.trim();
      if (trimmed.startsWith('<')) {
        return 'Server returned an unexpected error. Please verify file format/size and try again.';
      }
      return trimmed || fallback;
    }
    if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      if (typeof record.detail === 'string') {
        return record.detail;
      }
      if (Array.isArray(record.non_field_errors) && record.non_field_errors.length > 0) {
        return String(record.non_field_errors[0]);
      }
      const firstValue = Object.values(record)[0];
      if (Array.isArray(firstValue) && firstValue.length > 0) {
        return String(firstValue[0]);
      }
      if (typeof firstValue === 'string') {
        return firstValue;
      }
    }
    if (error.message) {
      return error.message;
    }
  }
  return fallback;
}
