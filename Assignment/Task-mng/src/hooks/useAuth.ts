'use client';

import { useEffect, useRef } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase/config';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { clearUser, fetchUserProfile } from '@/lib/redux/slices/authSlice';

export function useAuth() {
  const [firebaseUser, firebaseLoading] = useAuthState(auth);
  const dispatch = useAppDispatch();
  const { user, loading, error, isAuthenticated } = useAppSelector((state) => state.auth);

  // Track the UID we last fetched so we don't re-fetch on every render
  const lastFetchedUid = useRef<string | null>(null);

  useEffect(() => {
    if (firebaseLoading) return;

    if (firebaseUser) {
      // Only fetch profile if we haven't fetched for this UID yet
      if (lastFetchedUid.current !== firebaseUser.uid) {
        lastFetchedUid.current = firebaseUser.uid;
        dispatch(fetchUserProfile(firebaseUser.uid));
      }
    } else {
      // User signed out — clear everything and reset the ref
      lastFetchedUid.current = null;
      dispatch(clearUser());
    }
  }, [firebaseUser, firebaseLoading, dispatch]);

  return {
    user,
    // Only show loading while Firebase is still resolving OR we're actively fetching
    // the profile for the FIRST time. Don't show loading on subsequent renders.
    loading: firebaseLoading || (!!firebaseUser && !isAuthenticated && !error),
    error,
    isAuthenticated,
    firebaseUser,
  };
}
