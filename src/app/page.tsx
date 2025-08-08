import { redirect } from 'next/navigation'

export default function HomePage() {
  // For now, redirect to dashboard
  // Later this will be a proper landing page with authentication
  redirect('/dashboard')
}
