import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';

const PostGig = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    budget: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => {
      if (step === 1 && (!formData.title || !formData.budget)) {
          toast.error('Please fill in title and budget');
          return;
      }
      setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description) {
         toast.error('Please provide a description');
         return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/gigs', formData);
      toast.success('Gig posted successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post gig');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-surface-100 rounded-2xl shadow-sm border border-surface-200 overflow-hidden">
        
        {/* Progress Bar */}
        <div className="bg-surface-50 border-b border-surface-200 px-8 py-4 flex items-center justify-between">
            <h1 className="text-lg font-bold text-surface-900">New Project</h1>
            <div className="flex items-center space-x-2">
                <div className={`h-2 w-2 rounded-full ${step >= 1 ? 'bg-accent-500' : 'bg-surface-300'}`} />
                <div className={`h-1 w-8 rounded-full ${step >= 2 ? 'bg-accent-500' : 'bg-surface-200'}`} />
                <div className={`h-2 w-2 rounded-full ${step >= 2 ? 'bg-accent-500' : 'bg-surface-300'}`} />
            </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
            {/* Step 1: Basics */}
            {step === 1 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div>
                        <label className="block text-sm font-bold text-surface-400 mb-2">Project Title</label>
                        <input
                            type="text"
                            name="title"
                            autoFocus
                            placeholder="e.g. Build a React Landing Page"
                            className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent text-lg text-surface-900 placeholder-surface-500"
                            value={formData.title}
                            onChange={handleChange}
                        />
                        <p className="mt-2 text-xs text-surface-400">Keep it short and descriptive.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-surface-400 mb-2">Budget Estimate</label>
                        <div className="relative w-1/2">
                            <span className="absolute left-4 top-3.5 text-surface-400 font-bold">$</span>
                            <input
                                type="number"
                                name="budget"
                                placeholder="500"
                                min="0"
                                className="w-full pl-8 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent font-mono text-surface-900 placeholder-surface-500"
                                value={formData.budget}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Step 2: Details */}
            {step === 2 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div>
                        <label className="block text-sm font-bold text-surface-400 mb-2">Project Description</label>
                        <textarea
                            name="description"
                            autoFocus
                            rows="8"
                            placeholder="Describe the deliverables, timeline, and requirements..."
                            className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent resize-none leading-relaxed text-surface-900 placeholder-surface-500"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            )}

            {/* Footer / Actions */}
            <div className="mt-10 pt-6 border-t border-surface-200 flex justify-between items-center">
                {step > 1 ? (
                    <button 
                        type="button" 
                        onClick={prevStep}
                        className="text-surface-400 font-medium hover:text-surface-900 flex items-center px-4 py-2"
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" /> Back
                    </button>
                ) : (
                    <div /> // Spacer
                )}

                {step < 2 ? (
                    <button 
                        type="button" 
                        onClick={nextStep}
                        className="bg-surface-900 text-surface-50 px-6 py-2.5 rounded-lg font-bold flex items-center hover:bg-surface-800 transition-colors"
                    >
                        Next Step <ChevronRight className="h-4 w-4 ml-2" />
                    </button>
                ) : (
                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="bg-accent-600 text-white px-8 py-2.5 rounded-lg font-bold flex items-center hover:bg-accent-700 transition-colors shadow-lg shadow-accent-500/20 disabled:opacity-70"
                    >
                        {isSubmitting ? 'Publishing...' : (
                            <>Publish Gig <Check className="h-4 w-4 ml-2" /></>
                        )}
                    </button>
                )}
            </div>
        </form>
      </div>
    </div>
  );
};

export default PostGig;
