import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { store } from './app/store';
import './estilos/global.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación');
}

createRoot(raiz).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
