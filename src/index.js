require('dotenv').config({ path: './env/.env.playground' });
const { startServer } = require("@microsoft/agents-hosting-express");
const { weatherAgent } = require("./agent");

// Log environment status
console.log('Environment:', process.env.TEAMSFX_ENV);
console.log('GitHub Token status:', process.env.GITHUB_TOKEN ? 'Present' : 'Missing');

startServer(weatherAgent);
