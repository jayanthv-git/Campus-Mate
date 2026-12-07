import ReactDOM from 'react-dom/client';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import App from './app/App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/cinematic.css';

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
