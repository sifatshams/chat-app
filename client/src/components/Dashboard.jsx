import { Navigate } from 'react-router-dom';
import ChatWindow from './ChatWindow';

const Dashboard = () => {
  const userId = localStorage.getItem('trtc_userId');

  if (!userId) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen w-full overflow-hidden bg-white">
      <main className="h-full w-full">
        <ChatWindow />
      </main>
    </div>
  );
};

export default Dashboard;
