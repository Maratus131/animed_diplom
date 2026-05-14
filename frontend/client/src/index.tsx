import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./components/app/app";
import { Provider } from 'react-redux'
import { store } from './store'
import { ErrorMessage } from "./components/error-message/error-message";
import { NoticeMessage } from "./components/notice-message/notice-message";
import { checkAuthAction } from "./store/api-actions/auth";
import './styles/form-controls.css'
import './styles/theme.css'
import { ThemeProvider } from './theme/theme-context'

store.dispatch(checkAuthAction());

const root = createRoot(document.getElementById("root") as HTMLElement);

root.render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <ErrorMessage />
        <NoticeMessage />
        <App/>
      </ThemeProvider>
    </Provider>
  </StrictMode>
)
