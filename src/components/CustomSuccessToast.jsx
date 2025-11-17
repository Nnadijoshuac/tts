import { CheckCircle2 } from 'lucide-react';

export default function CustomSuccessToast({ closeToast, title, message }) {
  return (
    <div className="flex items-start p-4">
      <div className="flex-shrink-0">
        <CheckCircle2 className="w-6 h-6 text-green-400" />
      </div>
      <div className="ml-3 w-0 flex-1 pt-0.5">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{message}</p>
      </div>
      <div className="ml-4 flex-shrink-0 flex">
        <button
          onClick={closeToast}
          className="inline-flex rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <span className="sr-only">Close</span>
        </button>
      </div>
    </div>
  );
}
