import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';

const ChatWindow = lazy(() => import('./ChatWindow'));

const Dashboard = () => {
  const userId = localStorage.getItem('trtc_userId');

  if (!userId) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen w-full overflow-hidden bg-white">
      <main className="h-full w-full">
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-gray-500">Loading chat...</p>
            </div>
          }
        >
          <ChatWindow />
        </Suspense>
      </main>
    </div>
  );
};

export default Dashboard;
