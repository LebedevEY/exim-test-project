import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import ru from "antd/locale/ru_RU";
import { BrowserRouter } from "react-router-dom";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { App } from "./app/App";
import "@fontsource-variable/manrope";
import "./style.css";
dayjs.locale("ru");
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <ConfigProvider
    locale={ru}
    theme={{
      token: {
        motion: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        fontFamily: '"Manrope Variable", sans-serif',
        colorPrimary: "#345ff6",
        colorText: "#172239",
        colorBorder: "#dce2ed",
        borderRadius: 9,
        controlHeight: 38,
        fontWeightStrong: 700,
      },
    }}
  >
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </ConfigProvider>,
);
