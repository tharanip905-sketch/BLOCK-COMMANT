import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import TrendingPage from './pages/TrendingPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import BlogDetailsPage from './pages/BlogDetailsPage.jsx';
import AuthorProfilePage from './pages/AuthorProfilePage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MyPostsPage from './pages/MyPostsPage.jsx';
import CreateBlogPage from './pages/CreateBlogPage.jsx';
import EditBlogPage from './pages/EditBlogPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="relative flex min-h-screen flex-col">
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
              <div className="animate-float-slow absolute -right-24 -top-24 h-[480px] w-[480px] rounded-full bg-[#FF513F]/20 blur-[120px]" />
              <div className="animate-float-slow absolute -left-24 bottom-10 h-[420px] w-[420px] rounded-full bg-[#FF805F]/12 blur-[120px]" />
            </div>

            <Navbar />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/trending" element={<TrendingPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/blog/:id" element={<BlogDetailsPage />} />
                <Route path="/author/:id" element={<AuthorProfilePage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/my-posts" element={<ProtectedRoute><MyPostsPage /></ProtectedRoute>} />
                <Route path="/create-blog" element={<ProtectedRoute><CreateBlogPage /></ProtectedRoute>} />
                <Route path="/edit-blog/:id" element={<ProtectedRoute><EditBlogPage /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
