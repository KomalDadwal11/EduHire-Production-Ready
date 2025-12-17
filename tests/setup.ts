import '@testing-library/jest-dom';

// Mock environment variables
process.env.MONGODB_URI = 'mongodb://localhost:27017/eduhire-test';
process.env.AUTH_SECRET = 'test-secret-key';
process.env.AUTH_URL = 'http://localhost:3000';
