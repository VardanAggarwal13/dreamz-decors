import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import { toast } from 'sonner';
import Seo from '@/components/common/Seo';
import AuthShell from '@/components/common/AuthShell';
import GoogleButton from '@/components/common/GoogleButton';
import { authClient } from '@/lib/authClient';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

function FieldLabel({ children }) {
  return (
    <label className="mb-1.5 block text-[0.75rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
      {children}
    </label>
  );
}

export default function Register() {
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const rawFrom = redirectParam || location.state?.from?.pathname || '/';
  const from = rawFrom === '/login' || rawFrom === '/register' ? '/' : rawFrom;
  const isCheckoutRedirect = from.startsWith('/checkout') || from.startsWith('/cart');
  const loginUrl = from && from !== '/' ? `/login?redirect=${encodeURIComponent(from)}` : '/login';

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { data, error: err } = await authClient.signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
    });
    if (err) {
      setError(err.message || 'Unable to create account. Please try again.');
      setLoading(false);
      return;
    }
    setSession(data?.user || null);
    const firstName = data?.user?.name?.trim().split(/\s+/)[0];
    toast.success(firstName ? `Welcome to Dreamz Decor, ${firstName}!` : 'Account created — welcome!');
    navigate(from, { replace: true });
  };

  return (
    <>
      <Seo
        title="Create Account — DreamzDecor"
        description="Create your DreamzDecor account to save favourites and check out faster."
        canonical="/register"
        noIndex
      />
      <AuthShell
        eyebrow="Join Dreamz Decor"
        title="Start building your wall story today."
        description="Save pieces you love, track every order, and complete checkout in seconds — all in one place."
        points={['Faster, simpler checkout', 'Save and revisit favourites', 'Full order history']}
        cta={{ label: 'Already have an account? Sign in', href: loginUrl }}
      >
        {/* Form heading */}
        <div>
          <p className="eyebrow-gold">Create Account</p>
          <span className="gold-rule" />
          <h2 className="mt-2 font-display text-2xl text-ink sm:mt-4 sm:text-3xl">Join Dreamz Decor.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Thousands of homeowners are already styling with us.
          </p>
        </div>

        {/* Notice if coming from cart/checkout */}
        {isCheckoutRedirect && (
          <div className="mt-4 rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-ink flex items-start gap-2.5">
            <FiShoppingBag className="text-gold-deep shrink-0 mt-0.5" size={16} />
            <div>
              <p className="font-semibold text-ink">Create an account to complete your order</p>
              <p className="mt-0.5 text-ink-muted">Your cart items are saved and you will be directed straight to checkout.</p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-sale/25 bg-sale/8 px-4 py-3 text-sm text-sale">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="mt-4 space-y-3.5 sm:mt-7 sm:space-y-5">
          <div>
            <FieldLabel>Full name</FieldLabel>
            <Input
              required
              placeholder="Enter your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Email address</FieldLabel>
            <Input
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Password</FieldLabel>
            <PasswordInput
              required
              minLength={8}
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </Button>
        </form>

        {/* Divider */}
        <div className="my-4 flex items-center gap-4 sm:my-6">
          <span className="h-px flex-1 bg-hairline" />
          <span className="text-xs text-ink-muted">or</span>
          <span className="h-px flex-1 bg-hairline" />
        </div>

        <GoogleButton label="Sign up with Google" redirectTo={from} />

        {/* Switch */}
        <p className="mt-4 text-center text-sm text-ink-soft sm:mt-7">
          Already a member?{' '}
          <Link to={loginUrl} className="font-medium text-accent hover:text-accent-deep">
            Sign in
          </Link>
        </p>

        {/* Legal */}
        <p className="mt-5 text-center text-[0.75rem] leading-5 text-ink-muted">
          By creating an account you agree to our{' '}
          <Link to="/terms" className="underline hover:text-ink-soft">Terms</Link>
          {' '}and{' '}
          <Link to="/privacy" className="underline hover:text-ink-soft">Privacy Policy</Link>.
        </p>
      </AuthShell>
    </>
  );
}
