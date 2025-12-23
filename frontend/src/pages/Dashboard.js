import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getTickets } from '../store/slices/ticketSlice';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { tickets, isLoading } = useSelector((state) => state.tickets);

  useEffect(() => {
    dispatch(getTickets({}));
  }, [dispatch]);

  const openTickets = tickets.filter(t => t.status !== 'closed');
  const closedTickets = tickets.filter(t => t.status === 'closed');
  const urgentTickets = tickets.filter(t => t.priority === 'urgent' && t.status !== 'closed');

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.firstName}!</h1>
        <Link to="/create-ticket" className="btn btn-primary">
          + New Ticket
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Open Tickets</h3>
          <p className="stat-number">{openTickets.length}</p>
        </div>
        <div className="stat-card">
          <h3>Closed Tickets</h3>
          <p className="stat-number">{closedTickets.length}</p>
        </div>
        <div className="stat-card urgent">
          <h3>Urgent</h3>
          <p className="stat-number">{urgentTickets.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total</h3>
          <p className="stat-number">{tickets.length}</p>
        </div>
      </div>

      <div className="recent-tickets">
        <h2>Recent Tickets</h2>
        {isLoading ? (
          <div className="spinner"></div>
        ) : openTickets.length > 0 ? (
          <div className="tickets-list">
            {openTickets.slice(0, 5).map(ticket => (
              <Link to={`/tickets/${ticket._id}`} key={ticket._id} className="ticket-item">
                <div className="ticket-info">
                  <h3>{ticket.title}</h3>
                  <p>{ticket.description.substring(0, 100)}...</p>
                </div>
                <div className="ticket-meta">
                  <span className={`badge badge-${ticket.priority}`}>{ticket.priority}</span>
                  <span className={`badge badge-${ticket.status === 'open' ? 'primary' : 'warning'}`}>
                    {ticket.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="no-tickets">No open tickets. Create your first ticket!</p>
        )}
        
        {openTickets.length > 5 && (
          <Link to="/tickets" className="view-all-link">View all tickets →</Link>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
