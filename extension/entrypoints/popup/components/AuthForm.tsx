import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { apiClient } from '../utils/api';

type AuthMode = 'login' | 'register';

interface AuthFormProps {
  onAuthSuccess: () => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (authMode === "login") {
        const data = await apiClient<{ token: string; user: any }>("POST","/api/user/login",formData);

        if (!data.ok) {
          throw new Error(data.message || "Login failed");
        }

        // Store token in localStorage
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        onAuthSuccess();
      } else {
        const data = await apiClient<{ token: string; user: any }>(
          "POST",
          "/api/user/register",
          formData
        );

        if (!data.ok) {
          throw new Error(data.message || "Registration failed");
        }

        // Store token in localStorage
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        onAuthSuccess();
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error("Something went wrong");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-w-[320px] bg-white p-6 font-sans">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-black mb-2">
          {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="text-gray-600">
          {authMode === 'login' 
            ? 'Sign in to continue to your account' 
            : 'Sign up to get started'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {authMode === 'register' && (
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Full Name
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                placeholder="John Doe"
                required={authMode === 'register'}
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-black mb-2">
            Email Address
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={isLoading}
              className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">
            Password
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={isLoading}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
              className="absolute inset-y-0 right-0 flex items-center pr-3 disabled:cursor-not-allowed"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-black text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-900 transition-colors duration-200 flex items-center justify-center gap-2 disabled:bg-gray-700 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processing...
            </>
          ) : authMode === 'login' ? (
            <>
              <LogIn className="h-5 w-5" />
              Sign In
            </>
          ) : (
            <>
              <UserPlus className="h-5 w-5" />
              Sign Up
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={() => {
            if (!isLoading) {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
            }
          }}
          disabled={isLoading}
          className="w-full text-center text-gray-600 hover:text-black transition-colors duration-200 disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          {authMode === 'login' ? (
            <>
              Don't have an account? <span className="font-medium text-black">Sign up</span>
            </>
          ) : (
            <>
              Already have an account? <span className="font-medium text-black">Sign in</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-8 text-center text-xs text-gray-500">
        <p>This is a browser extension authentication form</p>
      </div>
    </div>
  );
};

export default AuthForm;