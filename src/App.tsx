import { BrowserRouter, Route, Routes } from "react-router";
import Home from "./pages/Home.tsx";
import Detail from "./pages/Detail.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const Client = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={Client}>
            <BrowserRouter>
                <Routes>
                    <Route path={"/"} element={<Home />} />
                    <Route path={"/detail/:id"} element={<Detail />} />
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
