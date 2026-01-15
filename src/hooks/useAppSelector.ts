import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';

export const useAppSelector = (selector: (state: RootState) => any) => {
  return useSelector(selector);
};