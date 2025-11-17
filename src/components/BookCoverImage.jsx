// src/components/BookCoverImage.jsx
import React, { useState, useEffect } from 'react';
import { getCoverImage } from '@/lib/indexedDb';
import { BookOpen } from 'lucide-react';

export default function BookCoverImage({ bookId, defaultCover }) {
  const [coverSrc, setCoverSrc] = useState(null);

  useEffect(() => {
    const loadCover = async () => {
      if (bookId) {
        const image = await getCoverImage(bookId);
        if (image) {
          setCoverSrc(image);
        } else {
          setCoverSrc(null); // Fallback to default if not found
        }
      }
    };
    loadCover();
  }, [bookId]);

  if (coverSrc) {
    return (
      <img 
        src={coverSrc} 
        alt={`Cover for book ${bookId}`}
        className="w-full h-full object-cover"
      />
    );
  }

  // Default cover if no image is found or still loading
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-400 to-indigo-600">
      {defaultCover || <BookOpen className="w-16 h-16 text-white opacity-50" />}
    </div>
  );
}
