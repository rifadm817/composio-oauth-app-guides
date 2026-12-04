import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import Shell from "@/components/Shell"
import Welcome from "@/pages/Welcome"
import How from "@/pages/How"
import Run from "@/pages/Run"
import Guides from "@/pages/Guides"
import GuidePage from "@/pages/GuidePage"

export default function App() {
  return (
    <TooltipProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route element={<Shell />}>
            <Route path="/how" element={<How />} />
            <Route path="/run" element={<Run />} />
            <Route path="/run/:id" element={<Run />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/guides/:slug" element={<GuidePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: "inherit" } }} />
    </TooltipProvider>
  )
}
