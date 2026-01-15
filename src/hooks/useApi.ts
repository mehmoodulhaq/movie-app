import { useCallback } from 'react';
import apiFetch, { AuthRefreshError } from '@/lib/apiClient';
import { useAppDispatch } from './useAppDispatch';
import { logOut } from '@/store/slices/authSlice';

export const useApi = () => {
  const dispatch = useAppDispatch();

  const request = useCallback(
    async (input: RequestInfo, init?: RequestInit) => {
      try {
        const res = await apiFetch(input, init);
        return res;
      } catch (err: any) {
        if (err instanceof AuthRefreshError || err?.message === 'AUTH_REFRESH_FAILED') {
          // refresh failed — ensure client state is cleared
          dispatch(logOut());
        }
        throw err;
      }
    },
    [dispatch]
  );

  return { request };
};

export default useApi;
