import { useRef, useState, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { BUILTIN_GALLERY_IMAGES } from '../data/defaultSiteData';
import type { ThemeConfig } from '../types/cms';
import { ResilientImage } from './ResilientImage';

interface AdminImagePickerProps {
  value: string;
  onChange: (nextUrl: string) => void;
  token: string;
  theme: ThemeConfig;
  label?: string;
}

export function AdminImagePicker({
  value,
  onChange,
  token,
  theme,
  label = '이미지 선택 또는 업로드',
}: AdminImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setUploadError('PNG, JPG, WEBP 파일만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('이미지 용량은 3MB 이하만 지원합니다.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || '이미지 업로드에 실패했습니다.');
        return;
      }
      onChange(data.url);
    } catch {
      setUploadError('이미지 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-700">{label}</span>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded-md bg-white hover:bg-neutral-50 cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? '업로드 중...' : '내 PC 이미지 업로드'}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
          {uploadError}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
        <div className="sm:col-span-4 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
          <ResilientImage
            src={value}
            alt="선택된 이미지 미리보기"
            className="w-full h-full object-cover"
            accentColor={theme.accentColor}
            surfaceColor={theme.surfaceColor}
          />
        </div>
        <div className="sm:col-span-8 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... 또는 기본 갤러리에서 선택"
            className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30"
          />
          <div className="flex flex-wrap gap-1.5">
            {BUILTIN_GALLERY_IMAGES.map((img) => {
              const selected = value === img.url;
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => onChange(img.url)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                  }`}
                >
                  {img.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
