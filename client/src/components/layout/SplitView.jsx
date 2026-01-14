import React from 'react';

const SplitView = ({ list, details, emptyMessage = "Select an item to view details" }) => {
  return (
    <div className="flex h-full overflow-hidden">
      {/* List Panel */}
      <div className="w-full md:w-[400px] lg:w-[450px] flex-shrink-0 border-r border-surface-200 h-full overflow-y-auto bg-surface-50">
        {list}
      </div>

      {/* Details Panel - Hidden on mobile if no selection, or conditionally shown based on routing */}
      <div className="hidden md:flex flex-1 h-full overflow-y-auto bg-surface-50 flex-col relative">
        {details ? details : (
            <div className="flex-1 flex items-center justify-center text-surface-400 p-10 text-center">
                <div>
                    <div className="mx-auto h-12 w-12 text-surface-300 mb-4 bg-surface-100 rounded-full flex items-center justify-center">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <p className="font-medium text-surface-500">{emptyMessage}</p>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default SplitView;
