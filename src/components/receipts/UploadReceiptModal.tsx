"use client";
import { useState, useRef } from "react";
import type { ExtractedReceipt } from "@/domain/models";
import { Modal, Button, Spinner } from "@/components/ui";

type Props = {
  onClose: () => void;
  onExtracted: (
    receiptId: string,
    extractedData: ExtractedReceipt,
    fileName: string,
    previewUrl: string | null
  ) => void;
  onError: (msg: string) => void;
};

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE = 8 * 1024 * 1024;

export function UploadReceiptModal({ onClose, onExtracted, onError }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setError(null);
    if (!ACCEPTED.includes(file.type)) {
      setError("Unsupported file type. Please upload JPG, PNG, WEBP, or PDF.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(`File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 8MB.`);
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/receipts/extract", { method: "POST", body: form });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.error || "Extraction failed. Please try again.");
      }

      const { receiptId, extractedData, previewUrl } = await res.json();
      onExtracted(receiptId, extractedData, file.name, previewUrl ?? null);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      onError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal title="Upload Receipt" onClose={onClose} size="md">
      <div className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        {uploading ? (
          <div className="flex flex-col items-center py-14 gap-4">
            <Spinner className="w-10 h-10 text-indigo-600" />
            <div className="text-center">
              <p className="text-gray-700 font-medium">Extracting receipt data…</p>
              <p className="text-gray-400 text-sm mt-1">Powered by Gemini AI</p>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files[0];
              if (file) processFile(file);
            }}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors select-none ${
              dragging
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
                e.target.value = "";
              }}
            />
            <div className="text-5xl mb-3">🧾</div>
            <p className="text-gray-800 font-semibold text-base">Drop your receipt here</p>
            <p className="text-gray-500 text-sm mt-1">or click to browse files</p>
            <p className="text-gray-400 text-xs mt-3">JPG · PNG · WEBP · PDF &nbsp;·&nbsp; Max 8 MB</p>
          </div>
        )}

        <div className="flex justify-between items-center pt-1">
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <p className="text-xs text-gray-400 italic">
            Gemini AI will extract the details automatically
          </p>
        </div>
      </div>
    </Modal>
  );
}
