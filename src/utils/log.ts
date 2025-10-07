// Định nghĩa các loại log
enum LogLevel {
  INFO = 'INFO',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
  WARN = 'WARN'
}

// Định nghĩa kiểu cho request config
interface RequestConfig {
  method: string;
  url: string;
  data?: any;
  headers?: Record<string, string>;
}

// Định nghĩa kiểu cho response
interface Response {
  status: number;
  config: RequestConfig;
  data?: any;
}

// Kiểm tra môi trường dev
const DEBUG = __DEV__;

// Utility function để format log message
const formatLogMessage = (prefix: string, config: RequestConfig): string => {
  return `${prefix} ${config.method}: ${config.url}`;
};

// Thay thế console.log bằng một Logger wrapper
class Logger {
  static log(level: LogLevel, message: string, data?: any): void {
    if (!DEBUG) return;
    
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${level}] ${message}`;
    
    switch (level) {
      case LogLevel.ERROR:
        console.error(formattedMessage);
        if (data) console.error(data);
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage);
        if (data) console.warn(data);
        break;
      default:
        console.log(formattedMessage);
        if (data) console.log(data);
    }
  }
}

// Các hàm xuất ra
export function requestLog(config: RequestConfig): RequestConfig {
  Logger.log(LogLevel.INFO, formatLogMessage('-->', config), {
    data: config.data,
    headers: config.headers
  });
  return config;
}

export function requestError(error: any): Promise<never> {
  Logger.log(LogLevel.ERROR, 'Request Error', error);
  return Promise.reject(error);
}

export function responseLog(response: Response): Response {
  Logger.log(
    LogLevel.INFO, 
    formatLogMessage(`<-- ${response.status}`, response.config),
    response
  );
  return response;
}

export function responseError(error: any): Promise<never> {
  const config = error.config || {};
  const response = error.response;
  
  if (response) {
    Logger.log(
      LogLevel.ERROR,
      formatLogMessage(`<--- ${response.status}`, config),
      response
    );
  } else {
    Logger.log(
      LogLevel.ERROR,
      formatLogMessage('<---', config),
      { message: 'Network Error', error }
    );
  }
  
  return Promise.reject(error);
}

// Tiện ích hỗ trợ - có thể export thêm các hàm này nếu cần
export const logger = {
  debug: (message: string, data?: any) => Logger.log(LogLevel.DEBUG, message, data),
  info: (message: string, data?: any) => Logger.log(LogLevel.INFO, message, data),
  warn: (message: string, data?: any) => Logger.log(LogLevel.WARN, message, data),
  error: (message: string, data?: any) => Logger.log(LogLevel.ERROR, message, data),
};