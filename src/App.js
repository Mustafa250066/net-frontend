import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import HomePage from './pages/HomePage';
import ShowDetailPage from './pages/ShowDetailPage';
import MovieDetailPage from './pages/MovieDetailPage';
import VideoPlayerPage from './pages/VideoPlayerPage';
import AdminDashboard from './pages/AdminDashboard';
import { Toaster } from '@/components/ui/sonner';
import Footer from './components/footer';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Create axios instance with auth
export const axiosInstance = axios.create({
  baseURL: API,
});

// Add token to requests
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// User session for watch progress
export const getUserSession = () => {
  let session = localStorage.getItem('userSession');
  if (!session) {
    session = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('userSession', session);
  }
  return session;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

function AppRoutes() {
  const { pathname } = useLocation();

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/show/:showId" element={<ShowDetailPage />} />
        <Route path="/movie/:movieId" element={<MovieDetailPage />} />
        <Route path="/watch/show/:showSlug/:seasonEpisode" element={<VideoPlayerPage />} />
        <Route path="/watch/movie/:movieSlug" element={<VideoPlayerPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
      {pathname.replace(/\/+$/, "") !== "/admin" && <Footer />}
    </>
  );
}

export default App;