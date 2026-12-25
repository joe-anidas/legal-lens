
'use client';
import { LogOut, User, Scale, LayoutDashboard, Settings, Home } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import logo from '@/images/logo.png';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '../ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { LanguageSwitcher } from './language-switcher';

const Header = () => {
  const { user, userRole, signOut, loading } = useAuth();
  const { t } = useTranslation();

  const getInitials = (email?: string | null) => {
    if (!email) return 'U';
    return email.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b bg-background">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src={logo}
                alt="LegalLens"
                width={36}
                height={36}
                className="rounded-lg"
              />
              <span className="text-xl font-semibold tracking-tight">LegalLens</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <nav className="hidden md:flex items-center gap-1">
                <Button asChild variant="ghost" size="sm">
                  <Link href="/">
                    {t('common.home')}
                  </Link>
                </Button>
                {userRole !== 'admin' && userRole !== 'lawyer' && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/consultation">
                      {t('common.consultation')}
                    </Link>
                  </Button>
                )}
                {userRole && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href={userRole === 'lawyer' ? '/dashboard/lawyer' : userRole === 'admin' ? '/dashboard/admin' : '/legal-lens'}>
                      {t('common.dashboard')}
                    </Link>
                  </Button>
                )}
              </nav>
            )}
            <LanguageSwitcher />
            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-9 w-9 rounded-full p-0" aria-label="Open account menu">
                       <Avatar className="h-9 w-9 border">
                        <AvatarImage src={user.photoURL || ''} alt={user.email || ''} />
                        <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">My Account</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="md:hidden">
                      <Link href="/">
                        <Home className="h-4 w-4" />
                        {t('common.home')}
                      </Link>
                    </DropdownMenuItem>
                    {userRole !== 'admin' && userRole !== 'lawyer' && (
                      <DropdownMenuItem asChild className="md:hidden">
                        <Link href="/consultation">
                          <Scale className="h-4 w-4" />
                          {t('common.consultation')}
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {userRole && (
                      <DropdownMenuItem asChild className="md:hidden">
                        <Link href={userRole === 'lawyer' ? '/dashboard/lawyer' : userRole === 'admin' ? '/dashboard/admin' : '/legal-lens'}>
                          <LayoutDashboard className="h-4 w-4" />
                          {t('common.dashboard')}
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="md:hidden" />
                    {userRole === 'lawyer' && (
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/lawyer/profile">
                          <User className="h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={signOut}>
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                    <Link href="/sign-in">{t('common.signIn')}</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/sign-up">{t('common.createAccount')}</Link>
                  </Button>
                </div>
              ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
