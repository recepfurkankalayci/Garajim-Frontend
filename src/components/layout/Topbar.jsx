import { Link } from 'react-router-dom';
import { ChevronRight, LogOut, Moon, Sun } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function Topbar({ pageLabel, theme, onToggleTheme, user, onLogout }) {
  return (
    <header className="dashboard-topbar flex h-[76px] items-center justify-between border-b border-[var(--home-border)] bg-[var(--home-surface)]">
      <div className="text-sm text-[var(--home-muted)]">
        Garajım <span className="mx-2 text-[var(--home-border)]">/</span>
        <span className="font-medium capitalize text-[var(--home-foreground)]">{pageLabel}</span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
          title={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
          className="text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]"
        >
          {theme === 'light' ? <Moon /> : <Sun />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="h-auto gap-3 rounded-xl px-2 py-1.5 text-[var(--home-foreground)] hover:bg-[var(--home-soft)]"
            >
              <Avatar className="size-9 ring-2 ring-[var(--home-border)]">
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                <AvatarFallback className="bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-5">{user.name}</span>
                <span className="block text-xs leading-4 text-[var(--home-muted)]">Araç sahibi</span>
              </span>
              <ChevronRight className="hidden size-4 rotate-90 text-[var(--home-muted)] sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="dashboard-logout-menu w-44 border-[var(--home-border)] bg-[var(--home-surface)] text-[var(--home-foreground)]"
          >
            <DropdownMenuItem asChild className="dashboard-logout-item cursor-pointer">
              <Link to="/login" onClick={onLogout} className="no-underline">
                <LogOut className="size-4" aria-hidden="true" />
                <span>Çıkış Yap</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default Topbar;