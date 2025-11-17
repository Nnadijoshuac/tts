'use client';

import React, { useRef, useEffect, useState } from 'react';

export default function PdfPageRenderer({ pdfDocument, pageNumber }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null); // Add containerRef
  const [page, setPage] = useState(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 }); // Add containerDimensions state

  useEffect(() => {
    const loadPage = async () => {
      if (pdfDocument && pageNumber !== null) {
        try {
          const pdfPage = await pdfDocument.getPage(pageNumber + 1); // pageNumber is 0-indexed, pdf.js is 1-indexed
          setPage(pdfPage);
        } catch (error) {
          console.error('Error loading PDF page:', error);
          setPage(null);
        }
      } else {
        setPage(null);
      }
    };

    loadPage();
  }, [pdfDocument, pageNumber]);

  useEffect(() => {
    if (page && canvasRef.current && containerDimensions.width > 0 && containerDimensions.height > 0) {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      const originalViewport = page.getViewport({ scale: 1 });
      const { width: pageWidth, height: pageHeight } = originalViewport;

      const scaleX = containerDimensions.width / pageWidth;
      const scaleY = containerDimensions.height / pageHeight;
      const scale = scaleX;

      const viewport = page.getViewport({ scale: scale });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      page.render(renderContext);
    }
  }, [page, containerDimensions]);

  useEffect(() => {
    const measureDimensions = () => {
      if (containerRef.current) {
        setContainerDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    measureDimensions(); // Initial measurement
    window.addEventListener('resize', measureDimensions);

    return () => {
      window.removeEventListener('resize', measureDimensions);
    };
  }, []); // Empty dependency array means this runs once on mount and cleans up on unmount

  return (
    <div ref={containerRef} className="flex justify-center items-center w-full h-full overflow-auto">
      <canvas ref={canvasRef} className="shadow-lg border border-gray-200" />
    </div>
  );
}
