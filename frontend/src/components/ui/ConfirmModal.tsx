import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed z-50 inset-0 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 text-center sm:p-0">
        <div
          className="fixed inset-0 bg-gray-500/75 transition-opacity animate-fadeIn"
          onClick={onCancel}
        />

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full animate-scaleIn">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div
                  className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full ${
                    danger ? 'bg-red-100' : 'bg-blue-100'
                  }`}
                >
                  <AlertTriangle className={`h-5 w-5 ${danger ? 'text-red-600' : 'text-blue-600'}`} />
                </div>
                <h3 className="ml-3 text-lg font-medium text-gray-900">{title}</h3>
              </div>
              <button
                onClick={onCancel}
                className="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm text-gray-600">{message}</p>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`w-full sm:w-auto inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-sm font-medium text-white transition-all active:scale-95 disabled:cursor-not-allowed ${
                danger
                  ? 'bg-red-600 hover:bg-red-700 disabled:bg-red-300'
                  : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300'
              }`}
            >
              {loading ? 'Please wait...' : confirmLabel}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="mt-2 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors active:scale-95"
            >
              {cancelLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
