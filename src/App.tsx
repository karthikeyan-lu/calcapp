import { createBrowserRouter, Link, Outlet, RouterProvider } from 'react-router'
import Home from './pages/Home'
import AddExpense from './pages/AddExpense'
import EditExpense from './pages/EditExpense'

function Layout() {
  return (
    <>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/add">Add Expense</Link>
      </nav>
      <Outlet />
    </>
  )
}

// RVW-11: a friendly error page instead of the browser's default error screen.
function ErrorPage() {
  return (
    <main className="app">
      <h1>Something went wrong</h1>
      <p>This page could not be displayed.</p>
      <Link to="/">Back to dashboard</Link>
    </main>
  )
}

// Exported so tests can mount the same routes in a createMemoryRouter.
// eslint-disable-next-line react-refresh/only-export-components
export const routes = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddExpense /> },
      { path: '/edit/:id', element: <EditExpense /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
