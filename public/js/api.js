// ============================================
// API Client — Centralized fetch wrapper
// ============================================

const API = {
  baseURL: '/api',

  // Get auth headers
  _headers() {
    const headers = { 'Content-Type': 'application/json' };
    const token = Auth.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  // Generic request
  async _request(method, endpoint, body = null) {
    const options = {
      method,
      headers: this._headers(),
    };

    if (body && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error.message === 'Failed to fetch') {
        throw new Error('Network error. Please check your connection.');
      }
      throw error;
    }
  },

  get(endpoint) {
    return this._request('GET', endpoint);
  },

  post(endpoint, body) {
    return this._request('POST', endpoint, body);
  },

  put(endpoint, body) {
    return this._request('PUT', endpoint, body);
  },

  delete(endpoint) {
    return this._request('DELETE', endpoint);
  }
};
