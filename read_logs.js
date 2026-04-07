const fs = require('fs');
const log = fs.readFileSync('docker/temp-backend-logs.log', 'utf16le');
const lines = log.split('\n');
console.log(lines.slice(-30).join('\n'));
