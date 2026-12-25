export const environment = {
  // URL du backend Render, injectée via la variable Vercel NG_APP_API_URL.
  // Ex. : NG_APP_API_URL=https://green-mauritania-backend.onrender.com
  apiUrl: process.env['NG_APP_API_URL'] ?? '',
};
