const fs = require('fs');
const path = require('path');
const logPath = path.join(__dirname, 'docker', 'temp-backend-logs.log');
const log = fs.readFileSync(logPath, 'utf16le');
console.log(log.substring(Math.max(0, log.length - 2000)));
