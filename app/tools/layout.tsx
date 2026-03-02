import { Nav } from '@/components/nav'

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Nav />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
