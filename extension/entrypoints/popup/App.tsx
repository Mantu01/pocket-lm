import { useState, useEffect } from 'react';
import AuthForm from "./components/AuthForm";
import Chat from "./components/Chat";
import Profile from "./components/Profile";
import { apiClient } from "./utils/api";

type Page = 'auth' | 'chat' | 'profile';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('auth');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log({token})
    if (token) {
      fetchProfile();
    } else {
      setIsLoading(false);
      setCurrentPage('auth');
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await apiClient<UserProfile>('GET', '/api/user/profile');
      if (data.ok && data.data) {
        setUser(data.data);
        setCurrentPage('chat');
      } else {
        localStorage.removeItem('token');
        setCurrentPage('auth');
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      localStorage.removeItem('token');
      setCurrentPage('auth');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = () => {
    fetchProfile();
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('auth');
  };

  if (isLoading) {
    return (
      <div className="w-100 h-150 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (currentPage === 'auth') {
    return <AuthForm onAuthSuccess={handleAuthSuccess} />;
  }

  if (currentPage === 'chat') {
    return <Chat onNavigateToProfile={() => setCurrentPage('profile')} />;
  }

  if (currentPage === 'profile') {
    return (
      <Profile
        user={user}
        onNavigateToChat={() => setCurrentPage('chat')}
        onLogout={handleLogout}
      />
    );
  }

  return null;
}

export default App;
