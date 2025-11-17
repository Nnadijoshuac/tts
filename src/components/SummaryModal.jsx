import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Maximize2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function SummaryModal({ isOpen, onClose, summary }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isOpen) return null;

  const truncatedSummary = summary && summary.split(' ').slice(0, 100).join(' ') + (summary.split(' ').length > 100 ? '...' : '');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`relative bg-white/80 backdrop-blur-lg rounded-xl shadow-2xl border border-white/20 overflow-hidden
              ${isExpanded ? 'w-full h-full max-w-4xl max-h-[90vh]' : 'w-full max-w-2xl max-h-[70vh]'}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title Bar */}
            <div className="flex items-center justify-between p-3 border-b border-white/30 bg-white/50">
              <div className="flex items-center space-x-2">
                <button
                  onClick={onClose}
                  className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center group"
                >
                  <X className="w-2 h-2 text-red-900 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button
                  onClick={() => setIsExpanded(false)} // Minimize/Collapse
                  className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 flex items-center justify-center group"
                >
                  <Minus className="w-2 h-2 text-yellow-900 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button
                  onClick={() => setIsExpanded(true)} // Maximize/Expand
                  className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center group"
                >
                  <Maximize2 className="w-2 h-2 text-green-900 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
              <h3 className="text-sm font-semibold text-gray-700 font-merriweather">Book Summary</h3>
              <div className="w-16"></div> {/* Spacer for alignment */}
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto h-full">
              <motion.div
                initial={{ height: 'auto' }}
                animate={{ height: isExpanded ? 'auto' : 'auto' }} // Height controlled by parent motion.div
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {isExpanded ? summary : truncatedSummary}
                </p>
              </motion.div>
              {summary && summary.split(' ').length > 100 && !isExpanded && (
                <button
                  onClick={() => setIsExpanded(true)}
                  className="mt-4 flex items-center text-book-primary hover:underline text-sm font-medium"
                >
                  Read More <ChevronDown className="w-4 h-4 ml-1" />
                </button>
              )}
              {isExpanded && (
                <button
                  onClick={() => setIsExpanded(false)}
                  className="mt-4 flex items-center text-book-primary hover:underline text-sm font-medium"
                >
                  Read Less <ChevronUp className="w-4 h-4 ml-1" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
