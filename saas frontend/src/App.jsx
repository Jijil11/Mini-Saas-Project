import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './store/store';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Backlog from './pages/Backlog';
import Login from './pages/Login';
import Register from './pages/Register';
import JoinProject from './pages/JoinProject';
import InvitePage from './pages/InvitePage';
import ActivityPage from './pages/ActivityPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access'); 
  return token ? children : <Navigate to="/login" replace />;
};


export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} /> 

            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard/:projectId" element={<Dashboard />} />
              <Route path="backlog" element={<Backlog />} />
              <Route path="/join/:id" element={<JoinProject />} />
              <Route path="/invite/:token" element={<InvitePage />} />
              <Route path="/dashboard/:projectId/activity" element={<ActivityPage/>} />
              <Route path="dashboard/:projectId/analytics" element={<AnalyticsDashboard/>} />
              
            </Route>

            <Route path="*" element={<Navigate to="/dashboard/1" replace />} />
          </Routes>
        </Router>
      </QueryClientProvider>
    </Provider>
  );
}