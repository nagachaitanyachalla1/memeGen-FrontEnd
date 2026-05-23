import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import CreateMemePage from './pages/CreateMemePage';
import GalleryPage from './pages/GalleryPage';
import SharedMemePage from './pages/SharedMemePage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <CreateMemePage /> },
      { path: 'gallery', element: <GalleryPage /> },
      { path: 'm/:id', element: <SharedMemePage /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
