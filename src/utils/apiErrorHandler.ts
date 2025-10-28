export interface APIError {
  message: string;
  code?: string;
  status?: number;
  isRetryable?: boolean;
  retryAfter?: number;
}

export class APIErrorHandler {
  private static instance: APIErrorHandler;
  private errorCounts: Map<string, number> = new Map();
  private circuitBreakers: Map<string, { failures: number; lastFailure: number; state: 'closed' | 'open' | 'half-open' }> = new Map();

  static getInstance(): APIErrorHandler {
    if (!APIErrorHandler.instance) {
      APIErrorHandler.instance = new APIErrorHandler();
    }
    return APIErrorHandler.instance;
  }

  handleError(error: any, context: string, retryCount: number = 0): APIError {
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second

    // Extract error information
    const status = error.response?.status || error.status || 500;
    const message = error.response?.data?.message || error.message || 'Unknown error';
    const code = error.code || error.response?.data?.code;

    // Log error with context
    console.error(`[${context}] API Error:`, {
      message,
      status,
      code,
      retryCount,
      timestamp: new Date().toISOString()
    });

    // Check if error is retryable
    const isRetryable = this.isRetryableError(status, error.code) && retryCount < maxRetries;

    // Calculate retry delay with exponential backoff
    const retryAfter = isRetryable ? baseDelay * Math.pow(2, retryCount) : undefined;

    // Update circuit breaker
    this.updateCircuitBreaker(context, status);

    return {
      message: this.getUserFriendlyMessage(status, message),
      code,
      status,
      isRetryable,
      retryAfter
    };
  }

  private isRetryableError(status: number, errorCode?: string): boolean {
    // Retry on network errors, server errors, and rate limits
    const retryableStatuses = [408, 429, 500, 502, 503, 504]; // Timeout, rate limit, server errors
    const retryableCodes = ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNREFUSED'];

    return retryableStatuses.includes(status) ||
           (errorCode && retryableCodes.includes(errorCode));
  }

  private getUserFriendlyMessage(status: number, originalMessage: string): string {
    switch (status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Authentication required. Please log in again.';
      case 403:
        return 'Access denied. You may not have permission for this action.';
      case 404:
        return 'The requested content was not found.';
      case 408:
        return 'Request timed out. Please try again.';
      case 429:
        return 'Too many requests. Please wait a moment before trying again.';
      case 500:
        return 'Server error. Please try again later.';
      case 502:
      case 503:
      case 504:
        return 'Service temporarily unavailable. Please try again later.';
      default:
        return originalMessage || 'An unexpected error occurred.';
    }
  }

  private updateCircuitBreaker(context: string, status: number): void {
    const breaker = this.circuitBreakers.get(context) || { failures: 0, lastFailure: 0, state: 'closed' as const };
    const now = Date.now();
    const failureThreshold = 5;
    const timeoutMs = 60000; // 1 minute

    if (status >= 500 || status === 429) {
      breaker.failures++;
      breaker.lastFailure = now;

      if (breaker.failures >= failureThreshold) {
        breaker.state = 'open';
        console.warn(`[${context}] Circuit breaker opened due to ${breaker.failures} failures`);
      }
    } else if (breaker.state === 'open' && now - breaker.lastFailure > timeoutMs) {
      breaker.state = 'half-open';
      console.log(`[${context}] Circuit breaker moved to half-open state`);
    } else if (breaker.state === 'half-open' && status < 500 && status !== 429) {
      breaker.failures = 0;
      breaker.state = 'closed';
      console.log(`[${context}] Circuit breaker closed - service recovered`);
    }

    this.circuitBreakers.set(context, breaker);
  }

  isCircuitBreakerOpen(context: string): boolean {
    const breaker = this.circuitBreakers.get(context);
    return breaker?.state === 'open';
  }

  async withRetry<T>(
    operation: () => Promise<T>,
    context: string,
    maxRetries: number = 3
  ): Promise<T> {
    let lastError: APIError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Check circuit breaker
        if (this.isCircuitBreakerOpen(context)) {
          throw new Error(`Circuit breaker is open for ${context}`);
        }

        return await operation();
      } catch (error) {
        lastError = this.handleError(error, context, attempt);

        if (!lastError.isRetryable || attempt === maxRetries) {
          break;
        }

        // Wait before retrying
        if (lastError.retryAfter) {
          await new Promise(resolve => setTimeout(resolve, lastError.retryAfter));
        }
      }
    }

    throw lastError;
  }
}

export const apiErrorHandler = APIErrorHandler.getInstance();
