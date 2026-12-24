"use client";

import { CldUploadWidget } from "next-cloudinary";
import { Upload } from "lucide-react";

interface UploaderProps {
  onUploadSuccess: (url: string) => void;
  label: string;
  acceptType?: "image" | "video";
}

interface CloudinaryUploadResult {
  event?: string;
  info?: {
    secure_url?: string;
  };
}

export default function CldUploader({
  onUploadSuccess,
  label,
  acceptType = "image",
}: UploaderProps) {
  return (
    <CldUploadWidget
      uploadPreset="cal_web_preset"
      options={{
        sources: ["local"],
        multiple: false,
        clientAllowedFormats:
          acceptType === "image" ? ["png", "jpg", "jpeg", "webp"] : ["mp4", "mov", "avi"],
        resourceType: acceptType,
      }}
      onSuccess={(result) => {
        const info = result?.info as CloudinaryUploadResult["info"];
        if (info?.secure_url) {
          onUploadSuccess(info.secure_url);
        }
      }}
    >
      {({ open }) => (
        <button
          type="button"
          onClick={() => open()}
          className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-[#1E1B7A] font-bold text-xs py-3 px-4 rounded-xl transition text-left flex items-center justify-between group"
        >
          <span>{label}</span>
          <span className="text-[10px] bg-[#1E1B7A] text-white group-hover:bg-[#FF6B1A] px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5 transition">
            <Upload className="w-3 h-3" />
            Upload
          </span>
        </button>
      )}
    </CldUploadWidget>
  );
}
