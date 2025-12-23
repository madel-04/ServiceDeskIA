import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUsers, createUser } from '../store/slices/userSlice';
import { getOffices, createOffice } from '../store/slices/officeSlice';

const AdminPanel = () => {
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.users);
  const { offices } = useSelector((state) => state.offices);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showOfficeForm, setShowOfficeForm] = useState(false);

  useEffect(() => {
    dispatch(getUsers());
    dispatch(getOffices());
  }, [dispatch]);

  const [userData, setUserData] = useState({
    email: '', password: '', firstName: '', lastName: '', role: 'standard'
  });

  const [officeData, setOfficeData] = useState({
    name: '', address: { city: '', country: '' }, location: { coordinates: [0, 0] }
  });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    await dispatch(createUser(userData));
    setUserData({ email: '', password: '', firstName: '', lastName: '', role: 'standard' });
    setShowUserForm(false);
  };

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    await dispatch(createOffice(officeData));
    setOfficeData({ name: '', address: { city: '', country: '' }, location: { coordinates: [0, 0] } });
    setShowOfficeForm(false);
  };

  return (
    <div className="container">
      <h1>Admin Panel</h1>
      
      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <h2>Users ({users.length})</h2>
          <button onClick={() => setShowUserForm(!showUserForm)} className="btn btn-primary">
            + New User
          </button>
        </div>

        {showUserForm && (
          <form onSubmit={handleCreateUser} className="mb-3">
            <div className="grid grid-cols-2">
              <input placeholder="First Name" className="form-control" value={userData.firstName} onChange={(e) => setUserData({...userData, firstName: e.target.value})} required />
              <input placeholder="Last Name" className="form-control" value={userData.lastName} onChange={(e) => setUserData({...userData, lastName: e.target.value})} required />
            </div>
            <input type="email" placeholder="Email" className="form-control mt-2" value={userData.email} onChange={(e) => setUserData({...userData, email: e.target.value})} required />
            <input type="password" placeholder="Password" className="form-control mt-2" value={userData.password} onChange={(e) => setUserData({...userData, password: e.target.value})} required />
            <select className="form-control mt-2" value={userData.role} onChange={(e) => setUserData({...userData, role: e.target.value})}>
              <option value="standard">Standard</option>
              <option value="service_desk">Service Desk</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" className="btn btn-success mt-2">Create User</button>
          </form>
        )}

        <div className="grid gap-2">
          {users.map(user => (
            <div key={user._id} className="card">
              <p><strong>{user.firstName} {user.lastName}</strong> - {user.email}</p>
              <span className="badge badge-primary">{user.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-3">
        <div className="flex justify-between items-center mb-3">
          <h2>Offices ({offices.length})</h2>
          <button onClick={() => setShowOfficeForm(!showOfficeForm)} className="btn btn-primary">
            + New Office
          </button>
        </div>

        {showOfficeForm && (
          <form onSubmit={handleCreateOffice} className="mb-3">
            <input placeholder="Office Name" className="form-control" value={officeData.name} onChange={(e) => setOfficeData({...officeData, name: e.target.value})} required />
            <input placeholder="City" className="form-control mt-2" value={officeData.address.city} onChange={(e) => setOfficeData({...officeData, address: {...officeData.address, city: e.target.value}})} />
            <div className="grid grid-cols-2 mt-2">
              <input type="number" placeholder="Longitude" className="form-control" value={officeData.location.coordinates[0]} onChange={(e) => setOfficeData({...officeData, location: {coordinates: [parseFloat(e.target.value), officeData.location.coordinates[1]]}})} required />
              <input type="number" placeholder="Latitude" className="form-control" value={officeData.location.coordinates[1]} onChange={(e) => setOfficeData({...officeData, location: {coordinates: [officeData.location.coordinates[0], parseFloat(e.target.value)]}})} required />
            </div>
            <button type="submit" className="btn btn-success mt-2">Create Office</button>
          </form>
        )}

        <div className="grid gap-2">
          {offices.map(office => (
            <div key={office._id} className="card">
              <p><strong>{office.name}</strong> - {office.address?.city || 'No city'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
