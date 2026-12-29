import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiShoppingBag,
  FiShoppingCart,
  FiMapPin,
  FiBell,
  FiGrid,
  FiLogOut,
} from 'react-icons/fi';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useNotificationStore } from '@/store/notificationStore';

const LINKS = [
  { to: '/account', label: 'My Account', Icon: FiUser, end: true },
  { to: '/account/orders', label: 'My Orders', Icon: FiShoppingBag },
  { to: '/account/addresses', label: 'Addresses', Icon: FiMapPin },
  { to: '/account/notifications', label: 'Notifications', Icon: FiBell },
];

// Account control shown when signed in: an avatar button that opens a
// dropdown with the user's account links and a logout action.
export default function AccountMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const cartCount = useCartStore((s) => s.items.reduce((total, item) => total + item.qty, 0));
  const unread = useNotificationStore((s) => s.unread);

  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        aria-expanded={open}
        className={`relative grid h-9 w-9 place-items-center rounded-full border text-xs font-semibold uppercase transition ${
          open
            ? 'border-gold/50 bg-gold/15 text-gold-deep'
            : 'border-hairline bg-bone-soft text-ink-soft hover:border-gold/40 hover:text-gold-deep'
        }`}
      >
        {initial}
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent px-1 text-[0.6875rem] font-bold text-bone ring-2 ring-bone shadow-sm">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-60 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-hairline/70 bg-bone-soft shadow-card">
          {/* Identity */}
          <div className="border-b border-hairline/60 px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">{user?.name || 'My account'}</p>
            {user?.email && <p className="mt-0.5 truncate text-xs text-ink-muted">{user.email}</p>}
          </div>

          {/* Links */}
          <nav className="py-1.5">
            {/* Cart — surfaced here on mobile (the bar drops its cart icon to
                center the logo); desktop keeps the cart icon in the navbar. */}
            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm text-ink-soft transition hover:bg-bone-muted/70 hover:text-ink lg:hidden"
            >
              <span className="flex items-center gap-3">
                <FiShoppingCart size={16} className="text-ink-muted" />
                Cart
              </span>
              {cartCount > 0 && (
                <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-accent px-1 text-[0.6875rem] font-bold text-bone">
                  {cartCount}
                </span>
              )}
            </Link>
            {LINKS.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm text-ink-soft transition hover:bg-bone-muted/70 hover:text-ink"
              >
                <span className="flex items-center gap-3">
                  <Icon size={16} className="text-ink-muted" />
                  {label}
                </span>
                {to === '/account/notifications' && unread > 0 && (
                  <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-accent px-1 text-[0.6875rem] font-bold text-bone">
                    {unread}
                  </span>
                )}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gold-deep transition hover:bg-gold/10"
              >
                <FiGrid size={16} />
                Admin Dashboard
              </Link>
            )}
          </nav>

          {/* Logout */}
          <div className="border-t border-hairline/60 py-1.5">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-ink-soft transition hover:bg-bone-muted/70 hover:text-accent"
            >
              <FiLogOut size={16} className="text-ink-muted" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
