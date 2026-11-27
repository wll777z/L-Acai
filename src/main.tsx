import { createRoot } from 'react-dom/client';
import { LazyMotion, domMax } from 'motion/react';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<LazyMotion features={domMax}><App /></LazyMotion>);
