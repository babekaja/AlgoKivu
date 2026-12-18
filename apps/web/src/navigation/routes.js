import { useEffect, useState } from 'react';

const route = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
export const go = (page, id) => {
  window.location.hash = '/' + page + (id ? '/' + id : '');
};

export function useRoute() {
  const [location, setLocation] = useState(route);
  useEffect(() => {
    const onHashChange = () => {
      setLocation(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return location;
}
