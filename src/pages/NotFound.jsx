import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PageHero from '../components/PageHero'
import usePageMeta from '../hooks/usePageMeta'

export default function NotFound() {
  usePageMeta('Page Not Found', 'The page you are looking for could not be found.')

  return (
    <PageHero
      breadcrumb="Page not found"
      eyebrow="404"
      title="This page could not be found."
      text="The link may be outdated, or the page may have moved. Return to the homepage to continue browsing."
    >
      <Link to="/" className="btn-white">
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </PageHero>
  )
}
