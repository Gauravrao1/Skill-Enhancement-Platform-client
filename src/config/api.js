const DEFAULT_API_URL = 'https://skill-enhancement-platform-server.vercel.app';
const configuredApiUrl = (process.env.REACT_APP_API_URL || DEFAULT_API_URL).trim().replace(/\/+$/, '');

export const API_URL = /\/api$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;
