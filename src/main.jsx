import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BirthdayExperience } from './BirthdayExperience';
import './style.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BirthdayExperience />
  </StrictMode>,
);
