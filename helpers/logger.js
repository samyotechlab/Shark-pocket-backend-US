var winston = require('winston');
var path = require('path');
var fs = require('fs');
var DailyRotateFile = require('winston-daily-rotate-file');

function setupLogger() {
  var timestamp = new Date().toISOString().replace(/T/, '_').replace(/:/g, '-').split('.')[0];
  var logFilename = path.join(__dirname, 'logs', 'log_' + timestamp + '.log');

  var logDir = path.join(__dirname, 'logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
  }

  var logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.printf(function (info) {
        return info.timestamp + ' - ' + info.level.toUpperCase() + ' - ' + info.message + (info.stack ? '\n' + info.stack : '');
      })
    ),
    transports: [
      new DailyRotateFile({
        filename: path.join(__dirname, 'logs', 'log_%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        level: 'info'
      })
    ]
  });

  return logger;
}

// Initialize and export logger
module.exports = setupLogger();