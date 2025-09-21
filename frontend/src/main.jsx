import './index.css'
import App from './App.jsx'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { router } from './routes';


const queryClient = new QueryClient();

const allRoutes = createBrowserRouter([router])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={allRoutes} />
    </QueryClientProvider>
  </StrictMode>,
)
