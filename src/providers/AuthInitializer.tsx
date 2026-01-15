'use client';

import React, { useEffect } from 'react';
import { useAppDispatch } from '@/hooks';
import { getCurrentUser } from '@/store/slices/authSlice';

export default function AuthInitializer() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(getCurrentUser()).catch(() => {
      /* ignore */
    });
  }, [dispatch]);

  return null;
}
