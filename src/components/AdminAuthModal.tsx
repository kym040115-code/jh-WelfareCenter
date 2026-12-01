import { useState, type FormEvent } from 'react';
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
  const [email, setEmail] = useState(adminStatus.claimedEmailHint || 'kym040115@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const isFirstRunSetup = !adminStatus.configured && !adminStatus.usingEnvSecret;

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
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '인증에 실패했습니다.');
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
      setError('서버와 통신할 수 없습니다. 잠시 후 다시 시도해 주세요.');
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
              {isFirstRunSetup ? '최초 관리자 비밀번호 설정' : '관리자 대시보드 로그인'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: theme.mutedTextColor }}>
              {isFirstRunSetup
                ? '안전한 CMS 운영을 위해 최초 1회 관리자 비밀번호를 등록합니다.'
                : 'JH 건강한 복지센터 통합 콘텐츠 관리 시스템'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium mb-1.5">
              관리자 이메일
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kym040115@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: theme.backgroundColor,
                borderColor: theme.borderColor,
                color: theme.textColor,
              }}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium mb-1.5">
              {isFirstRunSetup ? '새 비밀번호 설정 (6자 이상)' : '비밀번호'}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={6}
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
            <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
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
                  ? '관리자 계정 등록 및 입장'
                  : '로그인'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
