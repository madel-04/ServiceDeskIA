import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getTickets } from '../store/slices/ticketSlice';

const TicketList = () => {
  const dispatch = useDispatch();
  const { tickets, isLoading } = useSelector((state) => state.tickets);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(getTickets({ status: filter !== 'all' ? filter : undefined }));
  }, [dispatch, filter]);

  const filteredTickets = filter === 'all' ? tickets : tickets.filter(t => t.status === filter);

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h1>My Tickets</h1>
        <Link to="/create-ticket" className="btn btn-primary">+ New Ticket</Link>
      </div>

      <div className="mb-3">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="form-control">
          <option value="all">All Tickets</option>
          <option value="open">Open</option>
          <option value="assigned">Assigned</option>
          <option value="in-progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {isLoading ? <div className="spinner"></div> : (
        <div className="grid gap-2">
          {filteredTickets.map(ticket => (
            <Link to={`/tickets/${ticket._id}`} key={ticket._id} className="card">
              <div className="flex justify-between">
                <div>
                  <h3>{ticket.title}</h3>
                  <p>{ticket.description.substring(0, 100)}...</p>
                </div>
                <div>
                  <span className={`badge badge-${ticket.status === 'closed' ? 'success' : 'primary'}`}>
                    {ticket.status}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default TicketList;
