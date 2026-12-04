import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

function PageHeader({ title, back, children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <header className="header">
      <div className="row">
        {back && (
          <Link to={back} className="link">
            ‹ Back
          </Link>
        )}
        <h1>{title}</h1>
      </div>
      {children}
    </header>
  )
}

export default PageHeader
