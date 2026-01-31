import { createRoot } from 'react-dom/client'
import './i18n'; // Must be imported before App
import App from './App.tsx'
import './index.css'
import { QueryProvider } from './providers/QueryProvider'

// Import repair utilities and debugger for debugging
import './utils/templateQuestionRepair';
import './utils/questionTypeDebugger';
import './utils/questionTypePersistenceTest';

createRoot(document.getElementById("root")!).render(
  <QueryProvider>
    <App />
  </QueryProvider>
);
