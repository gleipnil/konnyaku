'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface NavItem {
  label: string;
  href: string;
  authRequired?: boolean;
}

const navItems: NavItem[] = [
  { label: 'イベント一覧', href: '/events' },
  { label: 'おすすめ', href: '/recommended' },
  { label: 'マイページ', href: '/profile', authRequired: true },
  { label: '管理画面', href: '/admin', authRequired: true },
];

interface NavigationProps {
  isMobile?: boolean;
  onLinkClick?: () => void;
}

export default function Navigation({ isMobile = false, onLinkClick }: NavigationProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const filteredNavItems = navItems.filter((item) => {
    if (item.authRequired && !session?.user) {
      return false;
    }
    return true;
  });

  return (
    <nav aria-label="メインナビゲーション">
      <ul
        className={
          isMobile
            ? 'flex flex-col space-y-2'
            : 'flex items-center space-x-1 lg:space-x-2'
        }
      >
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onLinkClick}
                className={
                  isMobile
                    ? `block px-4 py-3 rounded-md text-base font-medium transition-colors duration-200 ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`
                    : `px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`
                }
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
