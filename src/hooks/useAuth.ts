import { useAppSelector, useAppDispatch } from './index';
import { signIn, signUp, logOut } from '@/store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);
  const isAuthenticated = !!user;

  return {
    user,
    loading,
    error,
    isAuthenticated,
    signIn: (email: string, password: string, rememberMe?: boolean) => dispatch(signIn({ email, password, rememberMe })),
    signUp: (email: string, password: string, name: string) => dispatch(signUp({ email, password, name })),
    logOut: () => dispatch(logOut()),
  };
};