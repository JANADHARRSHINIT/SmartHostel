import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import { Utensils, Star, Calendar, RefreshCw } from 'lucide-react';

const StudentMessFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [mealType, setMealType] = useState('');
  const [menuItem, setMenuItem] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchFeedbacks = async () => {
    try {
      const res = await api.get('/mess/my');
      setFeedbacks(res.data);
    } catch (err) {
      console.error('Error fetching mess feedbacks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!mealType || rating === 0) {
      setErrorMsg('Please choose a meal type and select a star rating.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/mess/feedback', {
        mealType,
        menuItem,
        rating,
        comment
      });
      setSuccessMsg('Thank you! Your mess rating was recorded.');
      setMealType('');
      setMenuItem('');
      setRating(0);
      setComment('');
      fetchFeedbacks();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Mess Quality & Ratings" />
      
      <main className="flex-grow p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto">
        
        {/* Left Column: Star Rating Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-slate-100 flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-4">
              <Utensils className="text-brand-400 w-5 h-5" />
              <span>Submit Meal Feedback</span>
            </h3>

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Meal Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Meal Type</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  required
                >
                  <option value="">Choose Meal</option>
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                </select>
              </div>

              {/* Food Item Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Food Item / Today's Menu</label>
                <input
                  type="text"
                  placeholder="e.g. Dosa, Rice and Dal, Paneer Butter Masala"
                  value={menuItem}
                  onChange={(e) => setMenuItem(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                />
              </div>

              {/* Interactive Star Rating */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Rating Score</label>
                <div className="flex items-center gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none transition-transform duration-100 hover:scale-110"
                    >
                      <Star 
                        className={`w-7 h-7 ${
                          star <= (hoverRating || rating) 
                            ? 'text-amber-400 fill-amber-400' 
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  {rating > 0 && (
                    <span className="text-xs font-bold text-amber-400 ml-2">({rating} Star{rating > 1 ? 's' : ''})</span>
                  )}
                </div>
              </div>

              {/* Comment Box */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Comments / Suggestions</label>
                <textarea
                  rows="4"
                  placeholder="What did you like or what can be improved?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 text-xs font-semibold resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-500/10"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <span>Submit Rating</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Middle/Right Column: Feedback History Logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-slate-100 flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-4">
              <Calendar className="text-brand-400 w-5 h-5" />
              <span>My Meal Rating History ({feedbacks.length})</span>
            </h3>

            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
              </div>
            ) : feedbacks.length > 0 ? (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {feedbacks.map((feed) => (
                  <div 
                    key={feed._id} 
                    className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl hover:border-slate-750 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded font-bold uppercase">{feed.mealType}</span>
                          {feed.menuItem && (
                            <span className="text-xs font-bold text-slate-300">({feed.menuItem})</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-2 font-medium">{feed.comment || 'No comment written'}</p>
                        <span className="text-[10px] text-slate-500 block mt-2">Rated on {new Date(feed.date).toLocaleDateString()}</span>
                      </div>
                      
                      {/* Rating Stars Visual */}
                      <div className="flex text-amber-400 text-sm">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${
                              i < feed.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Utensils className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm">You haven't submitted any feedback on mess food yet.</p>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default StudentMessFeedback;
