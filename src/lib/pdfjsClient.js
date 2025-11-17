'use client';

import { useState, useEffect } from 'react';
import { ensurePdfjsLib } from '@/utils/fileParser';

export const usePdfjs = () => {
  const [pdfjs, setPdfjs] = useState(null);

  useEffect(() => {
    let isCancelled = false;
    const loadPdfjs = async () => {
      try {
        const pdfjsLib = await ensurePdfjsLib();
        if (!isCancelled) {
          setPdfjs(pdfjsLib);
        }
      } catch (error) {
        console.error('Failed to initialise PDF.js:', error);
      }
    };

    loadPdfjs();

    return () => {
      isCancelled = true;
    };
  }, []);

  return pdfjs;
};
