type LogFields = Record<string, unknown>

function write(level: string, message: string, fields?: LogFields) {
  const line = {
    level,
    message,
    time: new Date().toISOString(),
    ...fields,
  }
  // Structured JSON so log drains can parse without extra tooling.
  console.log(JSON.stringify(line))
}

export const logger = {
  info: (message: string, fields?: LogFields) => write("info", message, fields),
  warn: (message: string, fields?: LogFields) => write("warn", message, fields),
  error: (message: string, fields?: LogFields) => write("error", message, fields),
}
