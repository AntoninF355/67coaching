import { Redirect } from 'expo-router';

import { useAuth } from '@/lib/auth';

// Safety net for any unmatched path — most importantly the initial "/" when the
// user is logged out (the (tabs) group that owns "/" is gated off by auth).
// Send them somewhere valid based on their session.
export default function NotFound() {
  const { session } = useAuth();
  return <Redirect href={session ? '/' : '/login'} />;
}
