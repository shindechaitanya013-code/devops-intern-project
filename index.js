const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const APP_ENV = process.env.APP_ENV || 'local';

app.get('/', (req, res) => {
  res.send('Hello from my DevOps project! 🚀');
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', env: APP_ENV });
});

// Start the server only when run directly (not when imported by tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (${APP_ENV})`);
  });
}

module.exports = app;
