import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Download, Link2 } from "lucide-react"
import { toast } from "sonner"
import { GuideView } from "@/components/GuidePanel"
import { PageHeader } from "@/components/Shell"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getJSON, url, type Guide } from "@/lib/api"
import { niceApp } from "@/components/bits"

// One saved guide as its own page: Guides > App. Opened from the Guides gallery.
export default function GuidePage() {
  const { slug = "" } = useParams()
  const [guide, setGuide] = useState<Guide | null>(null)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    setGuide(null); setMissing(false)
    getJSON<Guide>(`api/guides/${slug}`).then(setGuide).catch(() => setMissing(true))
  }, [slug])
  const share = `${location.origin}${url("g/" + slug)}`
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-6 pt-8 pb-20">
          <div className="flex items-center justify-between gap-4">
            <Breadcrumb><BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink render={<Link to="/guides" />}>Guides</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>{guide ? niceApp(guide.app) : slug}</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList></Breadcrumb>
            <div className="flex shrink-0 items-center gap-1">
              <Button variant="ghost" className="h-8 gap-1.5 rounded-lg px-3 text-[14px] font-medium" onClick={() => { navigator.clipboard?.writeText(share); toast("Link copied") }}><Link2 className="size-4" />Copy link</Button>
              <Button variant="ghost" className="h-8 gap-1.5 rounded-lg px-3 text-[14px] font-medium" render={<a href={url(`g/${slug}.md`)} download />} nativeButton={false}><Download className="size-4" />.md</Button>
            </div>
          </div>
          <div className="mt-6">
            {missing ? <p className="t-body text-muted-foreground">This guide does not exist. <Link to="/guides" className="underline underline-offset-4">Back to Guides</Link></p>
              : guide ? <GuideView guide={guide} />
              : <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-40 w-full" /></div>}
          </div>
        </div>
      </div>
    </div>
  )
}
