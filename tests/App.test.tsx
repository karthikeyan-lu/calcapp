import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import App, { routes } from '../src/App'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('App', () => {
  // Smoke test for the entry point (keeps the default export covered — RVW-064).
  it('renders the default App without crashing', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
  })

  it('shows the CalcApp title on the home page', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
  })

  it('shows the Add Expense heading at /add', () => {
    renderAt('/add')
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
  })

  it.each(['/', '/add'])('offers the Dashboard and Add Expense links on %s', (path) => {
    renderAt(path)
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Add Expense' })).toHaveAttribute('href', '/add')
  })

  // RVW-064 / RVW-11: an unknown path renders the friendly error page.
  it('shows the error page for an unknown path', () => {
    renderAt('/does-not-exist')
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toBeInTheDocument()
  })
})
