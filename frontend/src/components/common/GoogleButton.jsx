import { FcGoogle } from 'react-icons/fc';
import { toast } from 'sonner';
import { authClient } from '@/lib/authClient';
import { isInAppBrowser } from '@/lib/inAppBrowser';

export default function GoogleButton({ label = 'Continue with Google', redirectTo = '/' }) {
  const handleClick = async () => {
    try {
      const cleanRedirect = redirectTo && redirectTo.startsWith('/') && redirectTo !== '/login' && redirectTo !== '/register'
        ? redirectTo
        : '/';
      // Redirects to Google, then back to callbackURL with a session cookie set.
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}${cleanRedirect}`,
        errorCallbackURL: `${window.location.origin}/login`,
      });
    } catch {
      toast.error('Google sign-in failed.');
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied. Paste it in Chrome or Safari.');
    } catch {
      toast.error('Could not copy. Use the menu at the top to open in your browser.');
    }
  };

  if (isInAppBrowser(navigator.userAgent)) {
    return (
      <div className="rounded-xl border border-hairline bg-bone-soft p-4 text-sm text-ink-soft">
        <p>
          Google sign-in does not work inside Instagram or Facebook. Open this page in Chrome or Safari
          from the menu at the top, or use your email instead.
        </p>
        <button type="button" onClick={copyLink} className="mt-2 font-medium text-accent underline underline-offset-4">
          Copy page link
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-hairline bg-white py-3.5 text-sm font-medium text-ink transition hover:border-gold/60 hover:bg-bone-soft"
    >
      <FcGoogle size={20} />
      {label}
    </button>
  );
}
