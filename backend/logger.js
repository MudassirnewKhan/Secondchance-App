const pino = require('pino');

let logger;

if (process.env.NODE_ENV !== 'production') {
    // In non-production environments, log to the console in a readable format
    logger = pino({
        level: 'debug',
        transport: {
            target: "pino-pretty", // Pretty-print the logs
        },
    });
} else {
    // In production, use default fast JSON logs
    logger = pino();
}

module.exports = logger;
