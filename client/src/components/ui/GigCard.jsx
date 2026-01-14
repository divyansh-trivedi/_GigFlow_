import React from 'react';
import { DollarSign, Clock, User } from 'lucide-react';

const GigCard = ({ gig, onClick, isActive }) => {
  const statusColors = {
    open: 'bg-accent-500',
    assigned: 'bg-orange-500',
    completed: 'bg-surface-400',
  };

  return (
    <div 
        onClick={() => onClick(gig)}
        className={`
            group relative p-5 border-b border-surface-200 cursor-pointer transition-all duration-200
            ${isActive ? 'bg-surface-100 shadow-md z-10 border-l-4 border-l-accent-500 pl-4' : 'hover:bg-surface-100 hover:shadow-sm bg-surface-50 border-l-4 border-l-transparent'}
        `}
    >
      <div className="flex flex-col h-full justify-between">
        <div>
            <div className="flex justify-between items-start mb-2">
                <h3 className={`text-sm font-bold leading-snug line-clamp-2 ${isActive ? 'text-accent-500' : 'text-surface-900 group-hover:text-primary-400'}`}>
                    {gig.title}
                </h3>
                <span className="text-xs font-bold text-surface-900 bg-surface-200 px-2 py-1 rounded ml-2 shadow-sm">
                    ${gig.budget}
                </span>
            </div>
            
            <p className="text-xs text-surface-400 line-clamp-2 mb-3 leading-relaxed">
                {gig.description}
            </p>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-surface-200">
             <div className="flex items-center space-x-3 text-[10px] text-surface-400 font-semibold tracking-wide uppercase">
                <span className="flex items-center"><User className="h-3 w-3 mr-1" /> {gig.ownerId?.name || 'Unknown'}</span>
                <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {new Date(gig.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
             </div>
             {gig.status === 'assigned' && (
                 <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                     ASSIGNED
                 </span>
             )}
        </div>
      </div>
    </div>
  );
};

export default GigCard;
