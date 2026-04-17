import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: parseInt(process.env['PORT'] ?? '3000', 10),
  jwtSecret: process.env['JWT_SECRET'] ?? 'demo_secret_CHANGE_IN_PRODUCTION',

  admin: {
    username: process.env['ADMIN_USERNAME'] ?? 'admin',
    password: process.env['ADMIN_PASSWORD'] ?? 'elflacoAdmin2024',
  },

  gloriaFood: {
    apiKey: process.env['GLORIA_FOOD_API_KEY'] ?? '',
    restaurantId: process.env['GLORIA_FOOD_RESTAURANT_ID'] ?? '',
    webhookSecret: process.env['GLORIA_FOOD_WEBHOOK_SECRET'] ?? '',
    baseUrl: 'https://pos.gloriaFood.com/api/v1',
  },

  simphony: {
    baseUrl: process.env['SIMPHONY_BASE_URL'] ?? '',
    username: process.env['SIMPHONY_USERNAME'] ?? '',
    password: process.env['SIMPHONY_PASSWORD'] ?? '',
    locationId: process.env['SIMPHONY_LOCATION_ID'] ?? '1',
    revenueCenterId: process.env['SIMPHONY_REVENUE_CENTER_ID'] ?? '1',
  },

  demoMode: process.env['DEMO_MODE'] !== 'false', // true por defecto
  corsOrigin: process.env['CORS_ORIGIN'] ?? 'http://localhost:4200',
};
