'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { Play, Pause, X, Volume2, Sun, Moon, Book, Loader, ArrowLeft, ArrowRight } from 'lucide-react'
import { useBookStore } from '@/store/bookStore'
import { useSettingsStore } from '@/store/settingsStore'
import { cn } from '@/lib/utils'
import { usePdfjs } from '@/lib/pdfjsClient';
import PdfPageRenderer from '@/components/PdfPageRenderer';
import { getPdfContent } from '@/lib/indexedDb';
import SummaryModal from '@/components/SummaryModal';

const FONT_SIZES = [
  { name: 'sm', class: 'text-sm' },
  { name: 'base', class: 'text-base' },
  { name: 'lg', class: 'text-lg' },
  { name: 'xl', class: 'text-xl' },
  { name: '2xl', class: 'text-2xl' },
]

const THEMES = {
  light: 'bg-background text-foreground',
  dark: 'bg-gray-900 text-gray-200',
  sepia: 'bg-amber-50 text-stone-800',
}

export default function BookReader({ book, onBack }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [fontSize, setFontSize] = useState('base')
  const [theme, setTheme] = useState('light')
  const [currentPage, setCurrentPage] = useState(0)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summary, setSummary] = useState('')
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState(null)

  const audioRef = useRef(null)
  const contentRef = useRef(null)
  const { updateBookProgress, getBookProgress } = useBookStore()
  const { settings } = useSettingsStore()
  const pdfjs = usePdfjs();
  const [pdfDocument, setPdfDocument] = useState(null);

  const isPdf = useMemo(() => book.isPdf, [book])
  const totalPages = useMemo(() => (isPdf ? (pdfDocument?.numPages || 0) : 1), [isPdf, pdfDocument])

  const { progress, setProgress, currentPosition, setCurrentPosition, savedPage } = useMemo(() => {
    const savedProgress = getBookProgress(book.id)
    return {
      progress: savedProgress.percentage || 0,
      setProgress: (p) => updateBookProgress(book.id, currentPosition, p, currentPage),
      currentPosition: savedProgress.position || 0,
      setCurrentPosition: (pos) => {
        const newProgress = isPdf ? ((currentPage + 1) / totalPages) * 100 : (pos / book.content.length) * 100
        updateBookProgress(book.id, pos, newProgress, currentPage)
      },
      savedPage: savedProgress.page || 0
    }
  }, [book.id, book.content?.length, getBookProgress, updateBookProgress, isPdf, totalPages, currentPage])
  
  useEffect(() => {
    if (isPdf && pdfjs) {
      const loadDocument = async () => {
        try {
          const storedPdfData = await getPdfContent(book.id);
          if (!storedPdfData) {
            console.warn('PDF data not found in IndexedDB for book:', book.id);
            setPdfDocument(null);
            setCurrentPage(0);
            return;
          }
          const doc = await pdfjs.getDocument({ data: storedPdfData }).promise;
          setPdfDocument(doc);
          setCurrentPage(savedPage);
        } catch (error) {
          console.error('Error loading PDF document from IndexedDB:', error);
          setPdfDocument(null);
        }
      };
      loadDocument();
    } else if (!isPdf) {
      setPdfDocument(null);
    }
  }, [isPdf, pdfjs, book.id, savedPage])

  useEffect(() => {
    const fetchVoices = async () => {
      const response = await fetch('/api/tts/voices');
      const data = await response.json();
      setVoices(data.voices);
      if (data.voices && data.voices.length > 0) {
        setSelectedVoice(data.voices[0]);
      }
    };
    fetchVoices();
  }, []);

  const pageContent = useMemo(() => {
    if (isPdf) {
      return ''; 
    }
    return book.content
  }, [isPdf, book.content, pdfDocument])

  const handlePlayPause = async () => {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (audioRef.current && audioRef.current.src && !audioRef.current.ended) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        const textToSpeak = isPdf ? pageContent : book.content.substring(currentPosition);
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToSpeak, voice: selectedVoice }),
        });
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        audioRef.current.src = audioUrl;
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const handleProgressChange = (e) => {
    const newProgress = parseFloat(e.target.value)
    if (isPdf) {
      const newPage = Math.floor((newProgress / 100) * totalPages)
      setCurrentPage(Math.min(newPage, totalPages - 1))
    } else {
      const newPosition = Math.floor((newProgress / 100) * book.content.length)
      setCurrentPosition(newPosition)
      if (isPlaying) {
        handlePlayPause();
      }
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1)
      handleStop()
    }
  }
  
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1)
      handleStop()
    }
  }

  const handleSummarize = async () => {
    setIsSummarizing(true);
    const response = await fetch('/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: book.content }),
    });
    const data = await response.json();
    setSummary(data.summary);
    setIsSummaryModalOpen(true);
    setIsSummarizing(false);
  };

  const highlightedContent = useMemo(() => {
    if (isPdf) {
      return (
        <PdfPageRenderer
          pdfDocument={pdfDocument}
          pageNumber={currentPage}
        />
      );
    }
    return <p>{pageContent}</p>;
  }, [pageContent, isPdf, pdfDocument, currentPage]);

  return (
    <div className={cn("h-full flex flex-col transition-colors duration-300", THEMES[theme])}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200/10 flex items-center justify-between flex-shrink-0">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold truncate">{book.title}</h2>
          {isPdf && (
            <p className="text-sm text-muted-foreground">
              Page {currentPage + 1} of {totalPages}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSummarize} disabled={isSummarizing} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-black">
            {isSummarizing ? <Loader className="w-5 h-5 animate-spin" /> : <Book className="w-5 h-5" />}
            <span>{isSummarizing ? 'Summarizing...' : 'Summarize'}</span>
          </button>
          <button onClick={() => setTheme('light')} className={cn("p-2 rounded-full", theme === 'light' && 'bg-gray-200/50')}><Sun className="w-5 h-5" /></button>
          <button onClick={() => setTheme('dark')} className={cn("p-2 rounded-full", theme === 'dark' && 'bg-gray-700/50')}><Moon className="w-5 h-5" /></button>
          <button onClick={() => setTheme('sepia')} className={cn("p-2 rounded-full font-serif", theme === 'sepia' && 'bg-amber-200/50')}>Aa</button>
          <div className="w-px h-6 bg-gray-200/10 mx-2"></div>
          <select value={selectedVoice?.name} onChange={e => setSelectedVoice(voices.find(v => v.name === e.target.value))} className="bg-transparent rounded-md text-black">
            {voices && voices.map(voice => <option key={voice.name} value={voice.name}>{voice.name}</option>)}
          </select>
          <div className="w-px h-6 bg-gray-200/10 mx-2"></div>
          <select value={fontSize} onChange={e => setFontSize(e.target.value)} className="bg-transparent rounded-md text-black">
            {FONT_SIZES.map(fs => <option key={fs.name} value={fs.name}>{fs.name.toUpperCase()}</option>)}
          </select>
          <div className="w-px h-6 bg-gray-200/10 mx-2"></div>
          <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200/10"><X className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Content Area */}
      <div ref={contentRef} className="flex-1 overflow-y-auto p-6 md:p-12">
        <div className={cn("max-w-3xl mx-auto prose prose-lg max-w-none transition-all", FONT_SIZES.find(f=>f.name===fontSize)?.class, isPdf && 'text-justify')}>
          {highlightedContent}
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-gray-200/10 bg-background/80 backdrop-blur-sm flex-shrink-0">
        <div className="max-w-3xl mx-auto">
          {/* Progress Bar */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs w-12 text-center">{ isPdf ? `${currentPage+1}/${totalPages}` : `${Math.round(progress)}%`}</span>
            <input
              type="range" min="0" max="100" step="0.1"
              value={progress}
              onChange={handleProgressChange}
              className="w-full h-1.5 bg-gray-400/20 rounded-full appearance-none cursor-pointer accent-primary"
            />
          </div>
          
          <div className="flex items-center justify-between">
            {isPdf ? (
              <div className="flex items-center gap-2">
                <button onClick={handlePrevPage} disabled={currentPage === 0} className="p-3 rounded-full hover:bg-accent disabled:opacity-50"><ArrowLeft className="w-5 h-5" /></button>
                <button onClick={handlePlayPause} className="p-4 bg-primary text-primary-foreground rounded-full shadow-lg">
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
                <button onClick={handleNextPage} disabled={currentPage === totalPages - 1} className="p-3 rounded-full hover:bg-accent disabled:opacity-50"><ArrowRight className="w-5 h-5" /></button>
              </div>
            ) : (
              <div className="flex items-center justify-center flex-1">
                <button onClick={handlePlayPause} className="p-4 bg-primary text-primary-foreground rounded-full shadow-lg">
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              <input
                type="range" min="0.5" max="2" step="0.1"
                value={playbackRate}
                onChange={e => {
                  setPlaybackRate(parseFloat(e.target.value));
                  if (audioRef.current) {
                    audioRef.current.playbackRate = parseFloat(e.target.value);
                  }
                }}
                className="w-24 h-1.5 bg-gray-400/20 rounded-full appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs w-8">{playbackRate.toFixed(1)}x</span>
            </div>
          </div>
        </div>
      </div>
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} />
      <SummaryModal isOpen={isSummaryModalOpen} onClose={() => setIsSummaryModalOpen(false)} summary={summary} />
    </div>
  )
}
