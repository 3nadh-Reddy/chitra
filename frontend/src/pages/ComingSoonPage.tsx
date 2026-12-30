import { Card } from '../components/ui/Card'

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <Card>
        <p className="text-sm text-navy-500">This screen has not been built yet.</p>
      </Card>
    </div>
  )
}
