import { PageHeader } from '@/components/page-header';
import { BoardView } from '@/components/board/board-view';

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <PageHeader />
      <BoardView />
    </div>
  );
}
