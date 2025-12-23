import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createTicket } from '../store/slices/ticketSlice';
import { getOffices } from '../store/slices/officeSlice';

const CreateTicket = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { offices } = useSelector((state) => state.offices);
  const { isLoading } = useSelector((state) => state.tickets);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
    office: '',
    workstation: '',
    latitude: 0,
    longitude: 0
  });
  const [files, setFiles] = useState([]);

  useEffect(() => {
    dispatch(getOffices());
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
      });
    }
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);
    data.append('priority', formData.priority);
    data.append('office', formData.office);
    data.append('workstation', formData.workstation);
    data.append('location', JSON.stringify({
      type: 'Point',
      coordinates: [formData.longitude, formData.latitude]
    }));
    
    files.forEach(file => {
      data.append('media', file);
    });

    const result = await dispatch(createTicket(data));
    if (!result.error) {
      navigate('/tickets');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Create New Ticket</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input type="text" id="title" name="title" className="form-control" value={formData.title} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea id="description" name="description" className="form-control" value={formData.description} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-2">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" className="form-control" value={formData.category} onChange={handleChange}>
                <option value="hardware">Hardware</option>
                <option value="software">Software</option>
                <option value="network">Network</option>
                <option value="facility">Facility</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select id="priority" name="priority" className="form-control" value={formData.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="office">Office *</label>
            <select id="office" name="office" className="form-control" value={formData.office} onChange={handleChange} required>
              <option value="">Select office</option>
              {offices.map(office => (
                <option key={office._id} value={office._id}>{office.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="workstation">Workstation</label>
            <input type="text" id="workstation" name="workstation" className="form-control" value={formData.workstation} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="media">Upload Photos/Videos</label>
            <input type="file" id="media" multiple accept="image/*,video/*" className="form-control" onChange={handleFileChange} />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Ticket'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTicket;
