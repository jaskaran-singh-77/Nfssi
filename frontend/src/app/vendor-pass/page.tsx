'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function VendorPassIndexPage() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const activeId = localStorage.getItem('activeApplicationId') || 'demo-app-101';
      router.replace(`/vendor-pass/${activeId}`);
    }
  }, [router]);

  return null;
}