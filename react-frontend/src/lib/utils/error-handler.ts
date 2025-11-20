/**
 * Error handling utilities
 * Provides centralized error handling and user-friendly error messages
 */

import { AxiosError } from 'axios';
import type { ApiError } from '@/types/photo';

/**
 * Error types for different scenarios
 */
export const ErrorType = {
  NETWORK: 'network',
  SERVER: 'server',
  NOT_FOUND: 'not_found',
  UNAUTHORIZED: 'unauthorized',
  FORBIDDEN: 'forbidden',
  VALIDATION: 'validation',
  UPLOAD: 'upload',
  UNKNOWN: 'unknown',
} as const;

export type ErrorType = typeof ErrorType[keyof typeof ErrorType];

/**
 * User-friendly error messages in Chinese
 */
const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.NETWORK]: '网络连接失败，请检查您的网络设置',
  [ErrorType.SERVER]: '服务器错误，请稍后重试',
  [ErrorType.NOT_FOUND]: '请求的资源不存在',
  [ErrorType.UNAUTHORIZED]: '未授权访问，请先登录',
  [ErrorType.FORBIDDEN]: '没有权限访问此资源',
  [ErrorType.VALIDATION]: '输入数据验证失败',
  [ErrorType.UPLOAD]: '文件上传失败，请重试',
  [ErrorType.UNKNOWN]: '发生未知错误，请重试',
};

/**
 * Determine error type from error object
 */
export function getErrorType(error: unknown): ErrorType {
  if (error instanceof AxiosError) {
    if (!error.response) {
      return ErrorType.NETWORK;
    }

    const status = error.response.status;
    
    if (status === 404) return ErrorType.NOT_FOUND;
    if (status === 401) return ErrorType.UNAUTHORIZED;
    if (status === 403) return ErrorType.FORBIDDEN;
    if (status === 400 || status === 422) return ErrorType.VALIDATION;
    if (status >= 500) return ErrorType.SERVER;
  }

  return ErrorType.UNKNOWN;
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: unknown, customMessage?: string): string {
  if (customMessage) {
    return customMessage;
  }

  if (error instanceof AxiosError && error.response?.data) {
    const apiError = error.response.data as ApiError;
    if (apiError.message) {
      return apiError.message;
    }
  }

  const errorType = getErrorType(error);
  return ERROR_MESSAGES[errorType];
}

/**
 * Format error for logging
 */
export function formatErrorForLog(error: unknown): string {
  if (error instanceof AxiosError) {
    return `[${error.code}] ${error.message} - ${error.config?.url}`;
  }

  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return String(error);
}
