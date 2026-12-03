import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PlatformProvider } from './features/PlatformContext'
import { MainLayout } from './layouts/MainLayout'
import { DashboardPage } from './pages/DashboardPage'
import { EducationPage } from './pages/EducationPage'
import { LibraryPage } from './pages/LibraryPage'
import { ModulesPage } from './pages/ModulesPage'
import { PracticePage } from './pages/PracticePage'
import { ProfessorPanelPage } from './pages/ProfessorPanelPage'
import { StudentPanelPage } from './pages/StudentPanelPage'
import { StudioPage } from './pages/StudioPage'

export function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/modules/:moduleId" element={<ModulesPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/education" element={<EducationPage />} />
            <Route path="/student" element={<StudentPanelPage />} />
            <Route path="/professor" element={<ProfessorPanelPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PlatformProvider>
  )
}

export default App
