import { createRoot } from 'react-dom/client';
import Portfolio from './Portfolio.jsx';
import Admin from './Admin.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(location.pathname.startsWith('/admin') ? <Admin /> : <Portfolio />);
