const path = require('path');
const { defineConfig } = require('cypress');

require('dotenv').config({ path: path.resolve(__dirname, '.env.development') });

const frontendUrl = process.env.REACT_APP_FRONTEND_URL || 'http://localhost:3001';

module.exports = defineConfig({
  e2e: {
    baseUrl: frontendUrl,
    video: false,
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 15000,
    env: {
      API_URL: process.env.REACT_APP_API_URL || 'http://localhost:4000',
      E2E_EMAIL_COLABORADOR: process.env.E2E_EMAIL_COLABORADOR || 'colaboradortest@mail.com',
      E2E_PASSWORD_COLABORADOR: process.env.E2E_PASSWORD_COLABORADOR || '12345678',
      E2E_EMAIL_COLECTIVO: process.env.E2E_EMAIL_COLECTIVO || 'colectivotest@mail.com',
      E2E_PASSWORD_COLECTIVO: process.env.E2E_PASSWORD_COLECTIVO || '12345678',
    },
  },
});