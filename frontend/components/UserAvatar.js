'use client';
import { useState } from 'react';

export default function UserAvatar({ user, size = 'md', className = '' }) {
  const [imageError, setImageError] = useState(false);

  const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const baseUrl = typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:4000'
      : 'https://nounou-app-production-0c7b24a4.up.railway.app';
    return `${baseUrl}${path}`;
  };

  const sizeClasses = {
    xs: 'w-8 h-8 text-sm',
    sm: 'w-10 h-10 text-base',
    md: 'w-12 h-12 text-lg',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-20 h-20 text-3xl',
    '2xl': 'w-24 h-24 text-4xl',
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || '?'
    : '?';

  const avatarUrl = getImageUrl(user?.avatarUrl);

  if (!avatarUrl || imageError) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br from-coral-300 to-sun-300 flex items-center justify-center font-bold text-white shadow-soft shrink-0 ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={`${user?.firstName || ''} ${user?.lastName || ''}`}
      className={`${sizeClass} rounded-full object-cover border-2 border-white shadow-soft shrink-0 ${className}`}
      onError={() => setImageError(true)}
    />
  );
}