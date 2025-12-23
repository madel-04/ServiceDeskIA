import React from 'react';
import { useSelector } from 'react-redux';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="container">
      <div className="card">
        <h1>Profile</h1>
        <div className="profile-info">
          <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
