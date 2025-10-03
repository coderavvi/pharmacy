import axios from 'axios';

const instance = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// No Authorization header needed for session-based auth
export default instance;
