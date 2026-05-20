'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import styles from './page.module.css';

function CallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refetch } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (error) {
      router.replace(`/login?error=${error}`);
      return;
    }

    if (token) {
      refetch().then(() => {
        router.replace('/');
      });
    } else {
      router.replace('/login?error=missing_token');
    }
  }, [searchParams, refetch, router]);

  return null;
}

export default function AuthCallbackPage() {
  return (
    <div className={styles.root}>
      <div className={styles.spinner} aria-label="Signing you in…" />
      <p className={styles.label}>Signing you in…</p>
      <Suspense>
        <CallbackInner />
      </Suspense>
    </div>
  );
}
