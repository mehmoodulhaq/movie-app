/**
 * Utility functions for the application
 */

/**
 * Combines multiple class names into a single string
 * Useful for conditional Tailwind CSS classes
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-primary-500', isDisabled && 'opacity-50')
 * // Returns: 'px-4 py-2 bg-primary-500 opacity-50'
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes
    .filter((cls) => typeof cls === 'string' && cls.length > 0)
    .join(' ');
}

/**
 * Formats bytes to human-readable file size
 *
 * @example
 * formatFileSize(1024) // '1.0 KB'
 * formatFileSize(1024 * 1024) // '1.0 MB'
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validates email format
 *
 * @example
 * isValidEmail('user@example.com') // true
 * isValidEmail('invalid-email') // false
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates password strength
 * Requires: at least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
 *
 * @example
 * isStrongPassword('Pass@word123') // true
 * isStrongPassword('password') // false
 */
export function isStrongPassword(password: string): boolean {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
}

/**
 * Generates a random string of specified length
 *
 * @example
 * generateRandomString(10) // 'abc123defg'
 */
export function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Formats date to readable string
 *
 * @example
 * formatDate(new Date()) // '01 Jan 2024'
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  };
  return d.toLocaleDateString('en-US', options);
}

/**
 * Checks if value is empty
 *
 * @example
 * isEmpty('') // true
 * isEmpty(null) // true
 * isEmpty([]) // true
 * isEmpty({}) // true
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Debounce function to limit function calls
 *
 * @example
 * const debouncedSearch = debounce((query) => fetchResults(query), 300)
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function to limit function calls
 *
 * @example
 * const throttledScroll = throttle(() => handleScroll(), 300)
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Deep clone an object
 *
 * @example
 * const cloned = deepClone({ a: { b: 1 } })
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Get query parameter from URL
 * @deprecated Use useSearchParams() hook from next/navigation instead for App Router compatibility.
 *
 * @example
 * getQueryParam('search') // Returns value of ?search=...
 */
export function getQueryParam(param: string): string | null {
  if (typeof window === 'undefined') return null;
  const url = new URL(window.location.href);
  return url.searchParams.get(param);
}

/**
 * Capitalize first letter of string
 *
 * @example
 * capitalize('hello') // 'Hello'
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Slugify string (convert to URL-friendly format)
 *
 * @example
 * slugify('Hello World!') // 'hello-world'
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}