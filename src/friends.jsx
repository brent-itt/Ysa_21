import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FriendsPage } from './FriendsPage';
import './style.css';
import './friends.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FriendsPage />
  </StrictMode>,
);
