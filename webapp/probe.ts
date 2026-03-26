import fs from 'fs';
const buffer = fs.readFileSync('vttState_dump.txt');
console.log('Total bytes:', buffer.length);
console.log('Hex (first 50):', buffer.slice(0, 50).toString('hex'));
console.log('UTF-8 (first 100):', buffer.slice(0, 100).toString('utf-8'));
console.log('UTF-16LE (first 100):', buffer.slice(0, 100).toString('utf16le'));
