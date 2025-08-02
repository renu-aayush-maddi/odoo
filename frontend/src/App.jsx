import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Header from './components/Layout/Header';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import TicketList from './components/Tickets/TicketList';
import TicketDetail from './components/Tickets/TicketDetail';
import TicketForm from './components/Tickets/TicketForm';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {user && <Header />}
      
      <main className={user ? "pt-16" : ""}>
        <Routes>
          <Route 
            path="/login" 
            element={!user ? <Login /> : <Navigate to="/tickets" />} 
          />
          <Route 
            path="/register" 
            element={!user ? <Register /> : <Navigate to="/tickets" />} 
          />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Navigate to="/tickets" />
            </ProtectedRoute>
          } />
          
          <Route path="/tickets" element={
            <ProtectedRoute>
              <TicketList />
            </ProtectedRoute>
          } />
          
          <Route path="/tickets/new" element={
            <ProtectedRoute>
              <TicketForm />
            </ProtectedRoute>
          } />
          
          <Route path="/tickets/:id" element={
            <ProtectedRoute>
              <TicketDetail />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
};

export default App;
