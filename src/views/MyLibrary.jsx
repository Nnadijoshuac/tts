import { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, BookOpen, Star, Eye, EyeOff, Search, ArrowUpDown, Trash2 } from 'lucide-react';
import { useBookStore } from '../store/bookStore';
import { parseFile, getSupportedFileTypes, getAcceptedMimeTypes, getAcceptedFileExtensions } from '../utils/fileParser';
import { storeCoverImage } from '../utils/bookCover';
import { base64ToUint8Array } from '../lib/utils';
import { storePdfContent } from '../lib/indexedDb';
import { toast } from 'react-toastify';
import CustomSuccessToast from '../components/CustomSuccessToast';
import BookCoverImage from '../components/BookCoverImage';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';


export default function MyLibrary({ onBookSelect }) {
  const { books, addBook, removeBook, updateBook, toggleFavorite, toggleHidden } = useBookStore();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('lastReadAt');
  const [showHidden, setShowHidden] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file) => {
    setIsUploading(true);
    setUploadProgress('Reading file...');
    
    try {
      console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      setUploadProgress('Extracting text content...');
      const parsedResult = await parseFile(file);
      console.log('Parse result received:', parsedResult);
      
      if (!parsedResult) {
        throw new Error('File parsing returned no result.');
      }
      
      if (parsedResult.type === 'text' && !parsedResult.content?.trim()) {
        throw new Error('The file appears to be empty or could not be parsed.');
      }
      
      if (parsedResult.type === 'pdf' && (!parsedResult.pages || parsedResult.pages.length === 0)) {
        throw new Error('No text could be extracted from the PDF. The PDF might be image-based or corrupted.');
      }

      setUploadProgress('Adding to library...');
      
      let newBookData = {
        fileName: file.name,
        filePath: file.name,
        fileType: file.type || getFileTypeFromName(file.name)
      };

      if (parsedResult.type === 'pdf') {
        newBookData.isPdf = true;
      } else {
        newBookData.content = parsedResult.content.trim();
        newBookData.isPdf = false;
        console.log(`Text file: ${newBookData.content.length} characters`);
      }

      const newBook = addBook(newBookData);
      console.log('Book added successfully:', newBook);

      if (parsedResult.cover) {
        await storeCoverImage(newBook.id, parsedResult.cover);
        console.log('Cover image stored in IndexedDB for book:', newBook.id);
        updateBook(newBook.id, { cover: newBook.id });
      }

      if (parsedResult.type === 'pdf' && parsedResult.pdfData) {
        const pdfUint8Array = base64ToUint8Array(parsedResult.pdfData);
        await storePdfContent(newBook.id, pdfUint8Array);
        console.log('PDF content stored in IndexedDB for book:', newBook.id);
      }
      
      setUploadProgress('');
      onBookSelect(newBook);
    } catch (error) {
      console.error('File processing error:', error);
      alert(`Error loading file: ${error.message}\n\nSupported formats: ${getSupportedFileTypes().join(', ')}`);
    } finally {
      setIsUploading(false);
      setUploadProgress('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const getFileTypeFromName = (fileName) => {
    const ext = fileName.toLowerCase().split('.').pop();
    const typeMap = {
      'txt': 'text/plain',
      'pdf': 'application/pdf',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'doc': 'application/msword',
      'md': 'text/markdown',
      'rtf': 'application/rtf'
    };
    return typeMap[ext] || 'unknown';
  };

  const handleConfirmDelete = () => {
    if (bookToDelete) {
      const book = books.find(b => b.id === bookToDelete);
      removeBook(bookToDelete);
      toast.success(
        <CustomSuccessToast 
          title="Book Deleted" 
          message={`"${book?.title}" has been removed from your library.`} 
        />, {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
        style: {
          background: 'white',
          color: '#000',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          fontFamily: 'inherit',
        }
      });
    }
    setIsModalOpen(false);
    setBookToDelete(null);
  };

  const filteredAndSortedBooks = useMemo(() => {
    return books
      .filter(book => !book.isHidden || showHidden)
      .filter(book => book.title.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'favorites') {
          return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
        }
        if (sortBy === 'lastReadAt') {
          return new Date(b.lastReadAt || 0) - new Date(a.lastReadAt || 0);
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [books, searchTerm, sortBy, showHidden]);

  return (
    <div className="h-full flex flex-col bg-book-background">
      <div className="p-6 border-b border-gray-200 bg-book-background">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-foreground font-merriweather">My Library</h2>
          <div className="flex gap-2">
            <button
              onClick={handleUploadClick}
              disabled={isUploading}
              className="flex items-center gap-2 px-6 py-3 bg-book-primary text-white rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md active:translate-y-0"
            >
              <Plus className="w-5 h-5" />
              {isUploading ? 'Processing...' : 'Add Book'}
            </button>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-book-primary focus:border-book-primary transition bg-white"
            />
          </div>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none w-full bg-white border border-gray-300 rounded-lg py-2 pl-3 pr-8 text-foreground focus:ring-2 focus:ring-book-primary focus:border-book-primary transition"
            >
              <option value="lastReadAt">Sort by Last Read</option>
              <option value="title">Sort by Title</option>
              <option value="favorites">Sort by Favorites</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <button onClick={() => setShowHidden(!showHidden)} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white">
            {showHidden ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            <span>{showHidden ? 'Hide Hidden' : 'Show Hidden'}</span>
          </button>
        </div>
        {isUploading && (
          <div className="mt-4">
            <p className="text-sm text-book-primary">{uploadProgress}</p>
            <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
              <div className="bg-book-primary h-1 rounded-full animate-pulse" style={{ width: '100%' }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {books.length === 0 ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center h-full text-center rounded-2xl border-2 border-dashed transition-all ${
              isDragging
                ? 'border-book-primary bg-book-primary/5 scale-[1.02]'
                : 'border-gray-300 bg-gray-50/50'
            }`}
          >
            <BookOpen className="w-20 h-20 text-gray-300 mb-6" />
            <h3 className="text-2xl font-semibold text-foreground mb-2 font-merriweather">Your Library is Empty</h3>
            <p className="max-w-sm mx-auto mb-6 text-gray-600">Add your first book to get started. You can drag & drop files here or click the button below.</p>
            
            <button
              onClick={handleUploadClick}
              disabled={isUploading}
              className="flex items-center gap-2 px-6 py-3 bg-book-primary text-white rounded-lg hover:bg-book-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-base font-semibold shadow-md mb-4"
            >
              <Plus className="w-5 h-5" />
              {isUploading ? 'Processing...' : 'Add Your First Book'}
            </button>
            
            {isDragging && (
              <p className="text-sm text-book-primary font-semibold animate-pulse">Drop your file here!</p>
            )}
            
            <p className="text-xs text-gray-500 mt-6">
              📁 Supported formats: <span className="font-semibold">{getSupportedFileTypes().join(', ')}</span>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredAndSortedBooks.map((book) => (
              <div
                key={book.id}
                className="group relative"
              >
                <div
                  onClick={() => onBookSelect(book)}
                  className="cursor-pointer"
                >
                  <BookCoverImage bookId={book.id} defaultCover={<BookOpen className="w-16 h-16 text-white opacity-50" />} />
                  <h3 className="mt-2 font-merriweather font-bold text-sm text-foreground line-clamp-2 leading-tight">
                    {book.title}
                  </h3>
                </div>
                <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => toggleFavorite(book.id)}
                    className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                  >
                    <Star className={`w-4 h-4 ${book.isFavorite ? 'text-yellow-400 fill-current' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => toggleHidden(book.id)}
                    className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                  >
                    <Eye className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => {
                      setBookToDelete(book.id);
                      setIsModalOpen(true);
                    }}
                    className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={`${getAcceptedMimeTypes()},${getAcceptedFileExtensions()}`}
        onChange={handleFileChange}
        className="hidden"
      />
      <ConfirmDeleteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalModal(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}