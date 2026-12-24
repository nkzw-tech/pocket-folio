import { Avatar } from '@nkzw/design';
import { useEffect, useState } from 'react';
export function AccountAvatar({ email, name }: { email: string; name: string }) {
  const [source, setSource] = useState<string>();
  useEffect(() => {
    if (!globalThis.crypto?.subtle) {
      return;
    }
    let cancelled = false;
    void crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase()))
      .then((digest) => {
        if (!cancelled) {
          const hash = Array.from(new Uint8Array(digest), (byte) =>
            byte.toString(16).padStart(2, '0'),
          ).join('');
          setSource(`https://www.gravatar.com/avatar/${hash}?s=96&d=404&r=g`);
        }
      })
      .catch(() => {
        // Initials remain available if hashing is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [email]);
  return (
    <Avatar
      className="account-avatar"
      decorative
      name={name}
      referrerPolicy="no-referrer"
      url={source}
    />
  );
}
