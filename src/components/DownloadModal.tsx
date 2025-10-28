import React, { useState } from 'react';
import { X, Download, Check, AlertCircle } from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: {
    title: string;
    type: string;
    size: string;
  };
}

const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose, content }) => {
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      setDownloadProgress(0);
      setIsDownloading(false);
      setIsComplete(false);
    }
  }, [isOpen]);

  const handleDownload = () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    // Simulate download progress
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsDownloading(false);
          setIsComplete(true);
          setTimeout(() => {
            onClose();
            setIsComplete(false);
            setDownloadProgress(0);
          }, 2000);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-effect rounded-2xl p-8 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-900/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            {isComplete ? (
              <Check className="w-8 h-8 text-green-500" />
            ) : (
              <Download className="w-8 h-8 text-red-500" />
            )}
          </div>
          <h2 className="text-2xl font-bold gradient-text mb-2">
            {isComplete ? 'Download Complete' : 'Download Content'}
          </h2>
          <p className="text-gray-400">
            {isComplete ? 'Your download is ready!' : 'Download this content for offline viewing'}
          </p>
        </div>

        <div className="space-y-6">
          <div className="glass-effect p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">{content.title}</h3>
            <div className="flex justify-between text-sm text-gray-400">
              <span>{content.type}</span>
              <span>{content.size}</span>
            </div>
          </div>

          {isDownloading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Downloading...</span>
                <span className="text-red-500">{downloadProgress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${downloadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {isComplete && (
            <div className="flex items-center justify-center space-x-2 text-green-500">
              <Check size={20} />
              <span>Download completed successfully</span>
            </div>
          )}

          {!isDownloading && !isComplete && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3 bg-yellow-900/20 rounded-lg border border-yellow-600/30">
                <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-200">
                  <p className="font-medium">Download Notice</p>
                  <p>This content will be available offline for 30 days. Downloads are for personal use only.</p>
                </div>
              </div>

              <button
                onClick={handleDownload}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Download className="mr-2 w-5 h-5" />
                Start Download
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DownloadModal;
