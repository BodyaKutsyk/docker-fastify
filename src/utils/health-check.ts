import http from 'node:http'

const options = {
  host: 'localhost',
  port: process.env.API_SERVER_PORT,
  path: '/health',
  timeout: 3000
}

const request = http.request(options, (res) => {
  if (res.statusCode === 200) {
    process.exit(0)
  } else {
    process.exit(1)
  }
})

request.on('error', () => {
  process.exit(1)
})

request.end();
