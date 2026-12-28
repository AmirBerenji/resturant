import { createBrowserRouter } from 'react-router'
import Root from './Root'
import Home from './pages/Home'
import MenuPage from './pages/MenuPage'
import DishPage from './pages/DishPage'
import CheckoutPage from './pages/CheckoutPage'
import ArMenuPage from './pages/ArMenuPage'
import NotFound from './pages/NotFound'

export const routes = [
  {
    path: '/',
    element: <Root />,
    children: [
      { index: true, element: <Home /> },
      { path: 'menu', element: <MenuPage /> },
      { path: 'menu/:slug', element: <DishPage /> },
      { path: 'ar-menu', element: <ArMenuPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export const createRouter = () => createBrowserRouter(routes)
