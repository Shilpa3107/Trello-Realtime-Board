import { LayoutGrid, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PageHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:px-6">
      <nav className="flex w-full items-center gap-4 text-lg font-medium md:text-sm">
        <a
          href="#"
          className="flex items-center gap-2 text-lg font-semibold md:text-base"
        >
          <LayoutGrid className="h-6 w-6 text-primary" />
          <span className="font-headline text-xl text-primary-foreground">Trello Realtime Board</span>
        </a>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub Repository">
              <Github className="h-5 w-5" />
            </a>
          </Button>
        </div>
      </nav>
    </header>
  );
}
