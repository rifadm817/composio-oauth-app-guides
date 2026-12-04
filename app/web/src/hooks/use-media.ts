import { useEffect, useState } from "react"

export function useMedia(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const f = () => setM(mq.matches)
    mq.addEventListener("change", f)
    f()
    return () => mq.removeEventListener("change", f)
  }, [q])
  return m
}
