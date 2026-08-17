import { CssBaseline, ThemeProvider, createTheme, AppBar, Toolbar, Button } from '@mui/material'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import CategoriesPage from './pages/CategoriesPage'
import DashboardPage from './pages/DashboardPage'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBar position="static">
          <Toolbar>
            <Button color="inherit" component={Link} to="/">Home</Button>
            <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
            <Button color="inherit" component={Link} to="/categories">Categorias</Button>
          </Toolbar>
        </AppBar>
        <Routes>
          <Route path="/" element={<div style={{ padding: 24 }}><h1>🚀 Finora - Controle Financeiro Pessoal</h1><p>Frontend iniciado com sucesso!</p></div>} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
