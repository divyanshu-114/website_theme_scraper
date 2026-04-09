import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5009/api';

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const scraperAPI = {
  scrape: (url: string) =>
    client.post('/scrape', { url }),
  getScrapeResult: (siteId: string) =>
    client.get(`/scrape/${siteId}`),
};

export const tokensAPI = {
  getAll: () =>
    client.get('/tokens'),
  getToken: (tokenId: string) =>
    client.get(`/tokens/${tokenId}`),
  updateToken: (tokenId: string, data: any) =>
    client.put(`/tokens/${tokenId}`, data),
  toggleLock: (tokenId: string, fields: string[], isLocked: boolean) =>
    client.post(`/tokens/${tokenId}/lock`, { fields, isLocked }),
};

export const versionsAPI = {
  getVersions: (tokenId: string) =>
    client.get(`/versions/${tokenId}`),
  getVersion: (tokenId: string, versionId: string) =>
    client.get(`/versions/${tokenId}/${versionId}`),
};

export default client;
