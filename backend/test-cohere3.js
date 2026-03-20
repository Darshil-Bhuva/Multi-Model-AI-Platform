const https = require('https');

const data = JSON.stringify({ message: 'hello', model: 'command' });
const options = {
  hostname: 'api.cohere.com',
  port: 443,
  path: '/v1/chat',
  method: 'POST',
  headers: {
    'Authorization': 'Bearer wcfFDG50RsCQIC0CVTToc7hcIFu8Dbv1YE8a1SrY',
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = https.request(options, res => {
  let chunks = '';
  res.on('data', d => chunks += d);
  res.on('end', () => console.log('STATUS:', res.statusCode, chunks));
});

req.on('error', error => console.error(error));
req.write(data);
req.end();
