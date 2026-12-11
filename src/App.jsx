import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Academics from './pages/Academics'
import Admissions from './pages/Admissions'
import Apply from './pages/Apply'
import ApplicationStatus from './pages/ApplicationStatus'
import Results from './pages/Results'
import Classes from './pages/Classes'
import ClassDetail from './pages/ClassDetail'
import QuizPage from './pages/QuizPage'
import Portal from './pages/Portal'
import StaffPortal from './pages/StaffPortal'
import SchoolLife from './pages/SchoolLife'
import News from './pages/News'
import NewsArticle from './pages/NewsArticle'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import Admin from './pages/Admin'
import EditorChrome from './content/EditorChrome'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="admin" element={<Admin />} />
        <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="academics" element={<Academics />} />
        <Route path="admissions" element={<Admissions />} />
        <Route path="admissions/apply" element={<Apply />} />
        <Route path="apply" element={<Apply />} />
        <Route path="admissions/status" element={<ApplicationStatus />} />
        <Route path="results" element={<Results />} />
        <Route path="classes" element={<Classes />} />
        <Route path="classes/:classId" element={<ClassDetail />} />
        <Route path="classes/:classId/quiz/:quizId" element={<QuizPage />} />
        <Route path="portal" element={<Portal />} />
        <Route path="staff" element={<StaffPortal />} />
        <Route path="school-life" element={<SchoolLife />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<NewsArticle />} />
        <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <EditorChrome />
    </>
  )
}
