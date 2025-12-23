import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getTicket } from '../store/slices/ticketSlice';

const TicketDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentTicket: ticket, isLoading } = useSelector((state) => state.tickets);

  useEffect(() => {
    dispatch(getTicket(id));
  }, [dispatch, id]);

  if (isLoading) return <div className="spinner"></div>;
  if (!ticket) return <div>Ticket not found</div>;

  return (
    <div className="container">
      <div className="card">
        <h1>{ticket.title}</h1>
        <div className="mb-2">
          <span className={`badge badge-${ticket.priority}`}>{ticket.priority}</span>
          <span className={`badge badge-${ticket.status === 'closed' ? 'success' : 'primary'}`} style={{marginLeft: '0.5rem'}}>
            {ticket.status}
          </span>
        </div>
        <p><strong>Category:</strong> {ticket.category}</p>
        <p><strong>Description:</strong> {ticket.description}</p>
        <p><strong>Office:</strong> {ticket.office?.name}</p>
        
        {ticket.media && ticket.media.length > 0 && (
          <div className="mt-3">
            <h3>Attachments</h3>
            <div className="grid grid-cols-2">
              {ticket.media.map((media, idx) => (
                <div key={idx}>
                  {media.type === 'image' && <img src={`http://localhost:5000${media.url}`} alt="Attachment" style={{maxWidth: '100%'}} />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketDetail;
