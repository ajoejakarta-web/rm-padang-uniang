import axios from 'axios';

// Google Apps Script API URL
const APPS_SCRIPT_URL =
'https://script.google.com/macros/s/AKfycbyvy6dzqBPiwY_zR7sNgBaMKHf304_20J_YZQ18UM1xkff-iNqYJC7Wq0vvNVC23xp8DA/exec';

console.log('API URL:', APPS_SCRIPT_URL);

const api = axios.create({
  baseURL: APPS_SCRIPT_URL,
});

// API Methods
export const kantinApi = {
  // Health check
  ping: async () => {
    const response = await api.get('', { params: { action: 'ping' } });
    return response.data;
  },

  // Get active products
  getProducts: async () => {
    const response = await api.get('', { params: { action: 'getProducts' } });
    return response.data;
  },

  // Get all products (including inactive)
  getAllProducts: async () => {
    const response = await api.get('', { params: { action: 'getAllProducts' } });
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('', { params: { action: 'getCategories' } });
    return response.data;
  },

  // Get transactions
  getTransactions: async () => {
    const response = await api.get('', { params: { action: 'getTransactions' } });
    return response.data;
  },

  // Get config
  getConfig: async () => {
    const response = await api.get('', { params: { action: 'getConfig' } });
    return response.data;
  },

  // Create transaction - Using native fetch with text/plain for Apps Script compatibility
  createTransaction: async (data) => {
    const url = `${APPS_SCRIPT_URL}?action=createTransaction`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    const responseJson = JSON.parse(responseText);
    
    return responseJson;
  },

  // Create product - Using native fetch with text/plain
  createProduct: async (data) => {
    const url = `${APPS_SCRIPT_URL}?action=createProduct`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    return JSON.parse(responseText);
  },

  // Update product - Using native fetch with text/plain
  updateProduct: async (data) => {
    const url = `${APPS_SCRIPT_URL}?action=updateProduct`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    return JSON.parse(responseText);
  },

  // Delete product (soft delete) - Using native fetch with text/plain
  deleteProduct: async (id) => {
    const url = `${APPS_SCRIPT_URL}?action=deleteProduct`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify({ id }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    return JSON.parse(responseText);
  },

  // Update transaction (for kasbon payment) - Using native fetch with text/plain
  updateTransaction: async (data) => {
    const url = `${APPS_SCRIPT_URL}?action=updateTransaction`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    return JSON.parse(responseText);
  },
};

export default kantinApi;
