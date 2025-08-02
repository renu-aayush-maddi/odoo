import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { formatDate, getPriorityColor, getStatusColor } from '../../utils/helpers';

const TicketCard = ({ ticket }) => {
  return (
    <Link to={`/tickets/${ticket._id}`}>
      <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200 p-6 border border-gray-200">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 truncate pr-2">
            {ticket.title}
          </h3>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
            {ticket.status}
          </span>
        </div>

        <p className="text-gray-600 text-sm line-clamp-2 mb-4">
          {ticket.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
            {ticket.category}
          </span>
          <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(ticket.priority)}`}>
            {ticket.priority}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <User className="h-4 w-4 mr-1" />
              {ticket.createdBy?.name}
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {formatDate(ticket.createdAt)}
            </div>
          </div>

          {ticket.voteCount !== 0 && (
            <div className="flex items-center space-x-1">
              {ticket.voteCount > 0 ? (
                <ThumbsUp className="h-4 w-4 text-green-500" />
              ) : (
                <ThumbsDown className="h-4 w-4 text-red-500" />
              )}
              <span className={ticket.voteCount > 0 ? 'text-green-600' : 'text-red-600'}>
                {Math.abs(ticket.voteCount)}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default TicketCard;
