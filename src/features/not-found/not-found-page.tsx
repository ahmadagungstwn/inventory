import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>Page not found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          The page you requested does not exist in this frontend milestone.
        </p>
        <Button asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
