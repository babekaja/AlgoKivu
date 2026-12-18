import { useState, useEffect, useCallback } from 'react';
import { BackHandler } from 'react-native';
export function useRoutes() {
  const [stack, setStack] = useState([{ name: 'home' }]);
  const route = stack.at(-1);
  const open = useCallback((name, id) => setStack((s) => [...s, { name, id }]), []);
  const replace = useCallback((name, id) => setStack((s) => [...s.slice(0, -1), { name, id }]), []);
  const tab = useCallback(
    (name) => setStack(name === 'home' ? [{ name }] : [{ name: 'home' }, { name }]),
    [],
  );
  const back = useCallback(() => {
    if (stack.length <= 1) return false;
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
    return true;
  }, [stack.length]);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', back);
    return () => listener.remove();
  }, [back]);
  return { route, open, replace, tab, back };
}
