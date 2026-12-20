const dotenv = require('dotenv');
dotenv.config(); // must run before anything reads process.env

const validateEnv = require('./config/validateEnv');
validateEnv();

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
