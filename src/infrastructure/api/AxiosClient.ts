import axios from "axios";
import type { InternalAxiosRequestConfig } from 'axios';

// API REST de Rust (Axum). La app de escritorio la levanta en 127.0.0.1:4000; se puede cambiar con VITE_API_URL.
const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:4000/api";

export const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use(async (config:InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
