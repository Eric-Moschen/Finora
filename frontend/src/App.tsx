import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { BrowserRouter } from 'react-router-dom'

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
        <div>
          <h1>🚀 Finora - Controle Financeiro Pessoal</h1>
          <p>Frontend iniciado com sucesso!</p>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
