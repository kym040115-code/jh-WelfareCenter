import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { AdminStatusResponse, AuthSession, ThemeConfig } from '../types/cms';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  adminStatus: AdminStatusResponse;
  theme: ThemeConfig;
  onAuthenticated: (session: AuthSession) => void;
}

export function AdminAuthModal({
  open,
  onClose,
  adminStatus,
  theme,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [status, setStatus] = useState<AdminStatusResponse>(adminStatus);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(adminStatus);
  }, [adminStatus]);

  useEffect(() => {
    if (!open) return;
    setError('');
    fetch('/api/admin/status')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const latest = (await res.json()) as AdminStatusResponse;
          setStatus(latest);
        }
      })
      .catch(() => {
        // Keep last known status
      });
  }, [open]);

  if (!open) return null;

  const isFirstRunSetup = !status.configured && !status.usingEnvSecret;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (isFirstRunSetup && password !== confirmPassword) {
      setError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isFirstRunSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setError(
          '백엔드 서버 응답을 받지 못했습니다. 새 창에서 개발용 주소(ais-dev)를 열었을 경우 Google 로그인이 필요하거나, 배포 주소(Shared App URL)로 접속해 주세요.'
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '비밀번호가 일치하지 않습니다.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated({
        token: data.token,
        email: data.email,
        expiresAt: data.expiresAt,
      });
    } catch {
      setError(
        '서버와 통신할 수 없습니다. 공유/배포된 앱 주소(Shared App URL)를 이용하거나 현재 창을 새로고침 후 다시 시도해 주세요.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div
        className="w-full max-w-md rounded-xl border p-6 sm:p-8 shadow-xl relative"
        style={{
          backgroundColor: theme.cardColor,
          borderColor: theme.borderColor,
          color: theme.textColor,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg transition-colors hover:bg-black/5 focus-visible:outline-2"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${theme.accentColor}1A`, color: theme.accentColor }}
          >
            {isFirstRunSetup ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <h2 id="admin-auth-title" className="text-xl font-semibold leading-tight">
              {isFirstRunSetup ? '최초 관리자 비밀번호 설정' : '관리자 로그인'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: theme.mutedTextColor }}>
              {isFirstRunSetup
                ? '사용하실 관리자 비밀번호를 1회 등록하면 바로 입장합니다.'
                : '관리자 비밀번호를 입력하면 대시보드로 이동합니다.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium mb-1.5">
              {isFirstRunSetup ? '관리자 비밀번호 설정 (6자 이상)' : '관리자 비밀번호'}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={6}
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: theme.backgroundColor,
                borderColor: theme.borderColor,
                color: theme.textColor,
              }}
            />
          </div>

          {isFirstRunSetup && (
            <div>
              <label htmlFor="admin-password-confirm" className="block text-sm font-medium mb-1.5">
                비밀번호 확인
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="비밀번호를 한 번 더 입력하세요"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: theme.backgroundColor,
                  borderColor: theme.borderColor,
                  color: theme.textColor,
                }}
              />
            </div>
          )}

          {error && (
            <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 hover:bg-black/5"
              style={{ borderColor: theme.borderColor, color: theme.mutedTextColor }}
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-opacity disabled:opacity-60 whitespace-nowrap shrink-0"
              style={{ backgroundColor: theme.accentColor }}
            >
              {submitting
                ? '확인 중...'
                : isFirstRunSetup
                  ? '비밀번호 등록 및 입장'
                  : '로그인'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
