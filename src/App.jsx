import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { supabase } from './lib/supabase';
import { useStore } from './store/useStore';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ItemDetail from './pages/ItemDetail';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import ChatWindow from './pages/ChatWindow';
import AuthModal from './components/AuthModal';
import './index.css';

function App() {
  const { setUserSession, isAuthModalOpen } = useStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserSession(session);
    });

    return () => subscription.unsubscribe();
  }, [setUserSession]);

  return (
    <Router>
      <div className="app-container">
        <Toaster position="top-center" toastOptions={{
          style: {
            background: '#141415',
            color: '#ededed',
            border: '1px solid #27272a'
          }
        }}/>
        <Navbar />
        <main style={{ paddingTop: '80px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/item/:id" element={<ItemDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:chatId" element={<ChatWindow />} />
          </Routes>
        </main>
        {isAuthModalOpen && <AuthModal />}
      </div>
    </Router>
  );
}

export default App;
