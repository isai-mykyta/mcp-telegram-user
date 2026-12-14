import winston from "winston";

export const LOG_LEVELS = ["error", "warn", "info", "debug"] as const;
export type LogLevel = typeof LOG_LEVELS[number];
export type LoggerServiceOptions = {level?: LogLevel; }

const levels: winston.config.AbstractConfigSetLevels = Object.fromEntries(LOG_LEVELS.map((level, index) => [level, index]));

export class LoggerService {
  private readonly logger: winston.Logger;

  constructor (options: LoggerServiceOptions = {}) {
    winston.addColors({
      info: "blue",
      warn: "yellow",
      error: "red",
      debug: "gray",
    });

    this.logger = winston.createLogger({
      levels,
      level: options.level ?? "info",
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize({ all: true }),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          const metaString = Object.keys(meta).length ? JSON.stringify(meta) : "";
          return `${timestamp} ${level}: ${message} ${metaString}`;
        })
      ),
      transports: [new winston.transports.Console()],
    });
  }

  public setLevel(level: LogLevel): void {
    this.logger.level = level;
  }

  public log(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    this.logger.log(level, message, meta);
  }

  public info(message: string, meta?: Record<string, unknown>): void {
    this.log("info", message, meta);
  }

  public warn(message: string, meta?: Record<string, unknown>): void {
    this.log("warn", message, meta);
  }

  public error(message: string, meta?: Record<string, unknown>): void {
    this.log("error", message, meta);
  }

  public debug(message: string, meta?: Record<string, unknown>): void {
    this.log("debug", message, meta);
  }
}

export const logger = new LoggerService();
