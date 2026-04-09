import React, { useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface URLInputProps {
  onScrape: (url: string) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export const URLInput: React.FC<URLInputProps> = ({
  onScrape,
  isLoading,
  error,
}) => {
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!url.trim()) {
      setLocalError('Please enter a URL');
      return;
    }

    try {
      new URL(url);
    } catch {
      setLocalError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    try {
      await onScrape(url);
      setUrl('');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to scrape website');
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste website URL (e.g., https://example.com)"
            disabled={isLoading}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2 font-medium transition"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLoading ? 'Scraping...' : 'Scrape'}
          </button>
        </div>

        {(localError || error) && (
          <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Error</p>
              <p className="text-sm">{localError || error}</p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
