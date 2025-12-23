import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PrivateRoute = ({ children, requireRole }) => {
  const { user, token } = useSelector((state) => state.auth);

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  if (requireRole && user.role !== requireRole) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default PrivateRoute;
