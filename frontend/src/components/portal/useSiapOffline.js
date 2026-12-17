import { useEffect, useState } from 'react';

/**
 * Apakah Portal Tim sudah tersimpan di ponsel dan bisa dibuka lagi tanpa sinyal?
 * 'menyiapkan' | 'siap' | 'belum'
 */
export default function useSiapOffline() {
  const [keadaan, setKeadaan] = useState('menyiapkan');

  useEffect(() => {
    const sw = navigator.serviceWorker;
    if (!sw || import.meta.env.DEV) {
      setKeadaan('belum');
      return undefined;
    }

    let hidup = true;
    let batas = null;
    const tanya = async () => {
      clearTimeout(batas);
      batas = setTimeout(() => hidup && setKeadaan((k) => (k === 'siap' ? k : 'belum')), 45000);
      const { active } = await sw.ready;
      if (!hidup) return;
      const saluran = new MessageChannel();
      saluran.port1.onmessage = ({ data }) => {
        if (!hidup) return;
        clearTimeout(batas);
        setKeadaan(data.siap ? 'siap' : 'belum');
      };
      active.postMessage({ jenis: 'siapkan-portal' }, [saluran.port2]);
    };

    tanya();
    sw.addEventListener('controllerchange', tanya);
    window.addEventListener('online', tanya);
    return () => {
      hidup = false;
      clearTimeout(batas);
      sw.removeEventListener('controllerchange', tanya);
      window.removeEventListener('online', tanya);
    };
  }, []);

  return keadaan;
}
